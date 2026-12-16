package com.enterprise.document.controller;

import com.enterprise.document.dto.AiChatRequest;
import com.enterprise.document.dto.AiResponse;
import com.enterprise.document.entity.Document;
import com.enterprise.document.entity.User;
import com.enterprise.document.service.AiService;
import com.enterprise.document.service.AuditLogService;
import com.enterprise.document.service.DocumentService;
import com.enterprise.document.service.NotificationService;
import com.enterprise.document.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private static final java.util.Set<String> ALLOWED_IMAGE_EXTENSIONS = java.util.Set.of("png", "jpg", "jpeg", "gif", "webp");

    private final AiService aiService;
    private final DocumentService documentService;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;
    private final EmailService emailService;

    @PostMapping("/chat")
    public ResponseEntity<AiResponse> chat(
            @RequestBody AiChatRequest request,
            @AuthenticationPrincipal User user
    ) {
        Long deptId = user.getDepartment() != null ? user.getDepartment().getId() : null;
        if (user.getRole() == com.enterprise.document.entity.Role.ADMIN) {
            deptId = null;
        }
        Long docId = request.getDocumentId();
        
        if (docId != null) {
            Document doc = documentService.getDocumentById(docId, user);
            documentService.validateDepartmentAccess(user, doc.getDepartment().getId());
        }

        Map<String, Object> aiResult = aiService.chatWithDocsResponse(request.getQuestion(), deptId, docId);
        String answer = aiResult.get("answer") != null ? aiResult.get("answer").toString() : null;

        List<String> sources = new ArrayList<>();
        Object rawSources = aiResult.get("sources");
        if (rawSources instanceof List<?>) {
            LinkedHashSet<String> uniqueSources = new LinkedHashSet<>();
            for (Object source : (List<?>) rawSources) {
                if (source instanceof String) {
                    String filename = ((String) source).trim();
                    if (!filename.isEmpty()) {
                        uniqueSources.add(filename);
                    }
                }
            }
            sources.addAll(uniqueSources);
        }

        auditLogService.log(user, "AI_CHAT", "Asked AI: '" + request.getQuestion() + "'" +
                (docId != null ? " (On Document ID: " + docId + ")" : " (On Department ID: " + deptId + ")"));

        return ResponseEntity.ok(
                AiResponse.builder()
                        .answer(answer)
                        .fileIndexed(false)
                        .sources(sources)
                        .build()
        );
    }

    @PostMapping("/summarize/{docId}")
    public ResponseEntity<Map<String, String>> summarize(
            @PathVariable Long docId,
            @AuthenticationPrincipal User user
    ) {
        Document doc = documentService.getDocumentById(docId, user);
        String summary = aiService.summarizeDocument(doc.getFilePath());
        
        auditLogService.log(user, "AI_SUMMARY", "Generated AI Summary for document: " + doc.getName());

        return ResponseEntity.ok(Map.of(
                "filename", doc.getName(),
                "summary", summary
        ));
    }

    @PostMapping("/deadlines/{docId}")
    public ResponseEntity<Map<String, Object>> getDeadlines(
            @PathVariable Long docId,
            @AuthenticationPrincipal User user
    ) {
        Document doc = documentService.getDocumentById(docId, user);
        Object deadlines = aiService.extractDeadlines(doc.getFilePath());
        
        auditLogService.log(user, "AI_DEADLINE", "Extracted deadlines for document: " + doc.getName());

        // Create notification for manual extraction
        try {
            if (deadlines instanceof java.util.List) {
                java.util.List<?> deadlinesList = (java.util.List<?>) deadlines;
                if (!deadlinesList.isEmpty()) {
                    notificationService.createNotification(
                            user,
                            "Extracted " + deadlinesList.size() + " deadline(s) from document '" + doc.getName() + "'.",
                            "DEADLINE_EXTRACTED"
                    );

                    for (Object item : deadlinesList) {
                        if (item instanceof java.util.Map) {
                            java.util.Map<?, ?> map = (java.util.Map<?, ?>) item;
                            String dateStr = (String) map.get("date");
                            if (dateStr != null && dateStr.length() >= 10) {
                                String datePart = dateStr.substring(0, 10);
                                try {
                                    java.time.LocalDate deadlineDate = java.time.LocalDate.parse(datePart);
                                    java.time.LocalDate today = java.time.LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
                                    if (deadlineDate.isEqual(today)) {
                                        String event = (String) map.get("event");
                                        notificationService.createNotification(
                                                user,
                                                "Urgent: Prepare for deadline today! '" + event + "' is scheduled for today.",
                                                "DEADLINE_ALERT"
                                        );
                                        emailService.sendDeadlineAlertEmail(
                                                user.getEmail(),
                                                user.getFullName(),
                                                doc.getName(),
                                                event,
                                                dateStr
                                        );
                                    }
                                } catch (Exception ex) {
                                    System.err.println("Failed to parse deadline date: " + datePart);
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to create manual extraction notification: " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                "filename", doc.getName(),
                "deadlines", deadlines
        ));
    }

    @PostMapping("/image-analysis")
    public ResponseEntity<Map<String, String>> analyzeImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("question") String question,
            @AuthenticationPrincipal User user
    ) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toLowerCase();
        }
        if (!ALLOWED_IMAGE_EXTENSIONS.contains(extension)) {
            throw new com.enterprise.document.exception.BadRequestException("Unsupported image file type. Supported types: " + String.join(", ", ALLOWED_IMAGE_EXTENSIONS));
        }

        String tempDir = System.getProperty("java.io.tmpdir");
        String uniqueName = UUID.randomUUID().toString() + "_" + originalFilename;
        Path tempPath = Paths.get(tempDir, uniqueName);
        Files.copy(file.getInputStream(), tempPath);

        try {
            String answer = aiService.analyzeImage(tempPath.toString(), question);
            auditLogService.log(user, "AI_IMAGE", "Performed standard image analysis: '" + question + "'");
            return ResponseEntity.ok(Map.of(
                    "filename", file.getOriginalFilename(),
                    "answer", answer
            ));
        } finally {
            Files.deleteIfExists(tempPath);
        }
    }

    @PostMapping("/circuit-analysis")
    public ResponseEntity<Map<String, String>> analyzeCircuit(
            @RequestParam("file") MultipartFile file,
            @RequestParam("question") String question,
            @AuthenticationPrincipal User user
    ) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toLowerCase();
        }
        if (!ALLOWED_IMAGE_EXTENSIONS.contains(extension)) {
            throw new com.enterprise.document.exception.BadRequestException("Unsupported image file type. Supported types: " + String.join(", ", ALLOWED_IMAGE_EXTENSIONS));
        }

        String tempDir = System.getProperty("java.io.tmpdir");
        String uniqueName = UUID.randomUUID().toString() + "_" + originalFilename;
        Path tempPath = Paths.get(tempDir, uniqueName);
        Files.copy(file.getInputStream(), tempPath);

        try {
            String answer = aiService.analyzeCircuit(tempPath.toString(), question);
            auditLogService.log(user, "AI_CIRCUIT", "Performed local Qwen circuit analysis: '" + question + "'");
            return ResponseEntity.ok(Map.of(
                    "filename", file.getOriginalFilename(),
                    "answer", answer
            ));
        } finally {
            Files.deleteIfExists(tempPath);
        }
    }

    @PostMapping("/search")
    public ResponseEntity<java.util.List<Map<String, Object>>> search(
            @RequestParam("query") String query,
            @AuthenticationPrincipal User user
    ) {
        Long deptId = user.getDepartment() != null ? user.getDepartment().getId() : null;
        if (user.getRole() == com.enterprise.document.entity.Role.ADMIN) {
            deptId = null;
        }
        java.util.List<Map<String, Object>> results = aiService.semanticSearch(query, deptId);
        
        auditLogService.log(user, "AI_SEARCH", "Performed semantic search: '" + query + "'");
        return ResponseEntity.ok(results);
    }
}
