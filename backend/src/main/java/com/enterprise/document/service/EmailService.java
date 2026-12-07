package com.enterprise.document.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class EmailService {

    @Value("${resend.api-key}")
    private String resendApiKey;

    private String getResendApiKey() {
        if (resendApiKey != null && !resendApiKey.trim().isEmpty()) {
            return resendApiKey;
        }
        // Fallback: Read directly from .env file in backend or root folder
        try {
            java.nio.file.Path envPath = java.nio.file.Paths.get(".env");
            if (!java.nio.file.Files.exists(envPath)) {
                envPath = java.nio.file.Paths.get("../.env");
            }
            if (java.nio.file.Files.exists(envPath)) {
                for (String line : java.nio.file.Files.readAllLines(envPath)) {
                    String trimmed = line.trim();
                    if (trimmed.startsWith("RESEND_API_KEY=")) {
                        return trimmed.split("=", 2)[1].trim();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("⚠️ [EMAIL SERVICE] Failed to read fallback .env file: " + e.getMessage());
        }
        return null;
    }

    private String getDynamicDescription(String eventName) {
        String lower = eventName.toLowerCase();
        if (lower.contains("boarding") || lower.contains("ticket") || lower.contains("flight") || lower.contains("travel")) {
            return "Today is the deadline for your travel ticket / boarding.";
        } else if (lower.contains("expire") || lower.contains("contract") || lower.contains("agreement") || lower.contains("renew")) {
            return "Today is the expiration / renewal date for your contract/agreement.";
        } else if (lower.contains("submit") || lower.contains("due") || lower.contains("assignment") || lower.contains("project")) {
            return "Today is the submission deadline for your project / task.";
        } else {
            return "Today is the deadline for your schedule / event: \"" + eventName + "\".";
        }
    }

    public void sendDeadlineAlertEmail(String toEmail, String fullName, String documentName, String eventName, String dateStr) {
        String activeApiKey = getResendApiKey();
        String description = getDynamicDescription(eventName);
        String subjectLine = "Urgent: AeroRAG Alert - " + (description.length() > 50 ? description.substring(0, 47) + "..." : description);

        System.out.println("==================================================================================");
        System.out.println("📧 [RESEND EMAIL SYSTEM] Preparing email via Resend API...");
        System.out.println("To: " + fullName + " <" + toEmail + ">");
        System.out.println("Subject: " + subjectLine);
        System.out.println("----------------------------------------------------------------------------------");
        System.out.println("Hello " + fullName + ",");
        System.out.println("");
        System.out.println("This is an automated alert from your AeroRAG Platform.");
        System.out.println(description);
        System.out.println("");
        System.out.println("Document Details:");
        System.out.println("📄 File Name: " + documentName);
        System.out.println("⏰ Event Detail: " + eventName);
        System.out.println("📅 Scheduled Date: " + dateStr);
        System.out.println("");
        System.out.println("Please prepare for this deadline immediately.");
        System.out.println("");
        System.out.println("Best regards,");
        System.out.println("AeroRAG Enterprise Team");
        System.out.println("==================================================================================");

        if (activeApiKey == null || activeApiKey.trim().isEmpty()) {
            System.err.println("⚠️ [RESEND EMAIL SYSTEM] RESEND_API_KEY is not configured.");
            return;
        }

        // Format HTML body beautifully
        String htmlBody = "<html><body style='font-family: Poppins, sans-serif; color: #1e293b; line-height: 1.6;'>" +
                "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;'>" +
                "<div style='background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 20px; border-radius: 8px 8px 0 0; text-align: center; color: white;'>" +
                "<h2 style='margin: 0;'>Urgent: Deadline Alert! ⏰</h2>" +
                "</div>" +
                "<div style='padding: 20px;'>" +
                "<p>Hello <strong>" + fullName + "</strong>,</p>" +
                "<p>This is an automated alert from your AeroRAG Platform. <strong>" + description + "</strong></p>" +
                "<div style='background-color: #f8fafc; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px;'>" +
                "<p style='margin: 0 0 8px 0;'><strong>📄 Document:</strong> " + documentName + "</p>" +
                "<p style='margin: 0 0 8px 0;'><strong>⏰ Details:</strong> " + eventName + "</p>" +
                "<p style='margin: 0;'><strong>📅 Deadline Time:</strong> " + dateStr + "</p>" +
                "</div>" +
                "<p>Please log in to your portal and prepare for this deadline immediately.</p>" +
                "<p style='margin-top: 30px; font-size: 0.85rem; color: #64748b;'>Best regards,<br>AeroRAG Enterprise Team</p>" +
                "</div>" +
                "</div>" +
                "</body></html>";

        // JSON payload
        String jsonPayload = "{" +
                "\"from\": \"AeroRAG Alerts <onboarding@resend.dev>\"," +
                "\"to\": [\"" + toEmail + "\"]," +
                "\"subject\": \"" + subjectLine + "\"," +
                "\"html\": \"" + htmlBody.replace("\"", "\\\"").replace("\n", "").replace("\r", "") + "\"" +
                "}";

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + activeApiKey.trim())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                System.out.println("🚀 [RESEND EMAIL SYSTEM] Email sent successfully! Response: " + response.body());
            } else {
                System.err.println("⚠️ [RESEND EMAIL SYSTEM] Resend API error (HTTP " + response.statusCode() + "): " + response.body());
            }
        } catch (Exception e) {
            System.err.println("❌ [RESEND EMAIL SYSTEM] Failed to send email: " + e.getMessage());
        }
    }
}
