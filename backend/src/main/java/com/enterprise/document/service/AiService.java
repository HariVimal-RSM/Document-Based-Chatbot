package com.enterprise.document.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.io.File;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AiService {

    private static final ParameterizedTypeReference<Map<String, Object>> MAP_RESPONSE_TYPE =
            new ParameterizedTypeReference<>() {};

    @Value("${app.ai-engine.base-url}")
    private String aiEngineUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public void ingestDocument(String filePath, String fileName, Long docId, Long deptId, Long ownerId) {
        String url = aiEngineUrl + "/api/ingest";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new FileSystemResource(new File(filePath)));
        body.add("document_id", docId.toString());
        body.add("department_id", deptId.toString());
        body.add("owner_id", ownerId.toString());

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            if (response.getStatusCode() != HttpStatus.OK) {
                System.err.println("Failed to ingest document in AI engine. Status: " + response.getStatusCode());
            }
        } catch (Exception e) {
            System.err.println("Error calling AI Ingest endpoint: " + e.getMessage());
        }
    }

    public void deleteDocument(Long docId) {
        String url = aiEngineUrl + "/api/delete";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("document_id", docId.toString());

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            if (response.getStatusCode() != HttpStatus.OK) {
                System.err.println("Failed to delete document in AI engine. Status: " + response.getStatusCode());
            } else {
                System.out.println("Successfully requested deletion of document " + docId + " from vector store.");
            }
        } catch (Exception e) {
            System.err.println("Error calling AI Delete endpoint: " + e.getMessage());
        }
    }

    public Map<String, Object> chatWithDocsResponse(String question, Long deptId, Long docId) {
        String url = aiEngineUrl + "/api/chat";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> filter = new HashMap<>();
        if (docId != null) {
            filter.put("document_id", docId.toString());
        } else if (deptId != null) {
            filter.put("department_id", deptId.toString());
        }

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("question", question);
        if (!filter.isEmpty()) {
            requestBody.put("filter", filter);
        }

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                Map<String, Object> result = new HashMap<>();
                Object answer = responseBody.get("answer");
                result.put("answer", answer != null ? answer.toString() : null);

                List<String> sources = new ArrayList<>();
                Object rawSources = responseBody.get("sources");
                if (rawSources instanceof List<?>) {
                    for (Object source : (List<?>) rawSources) {
                        if (source instanceof String && !((String) source).isBlank()) {
                            sources.add(((String) source).trim());
                        }
                    }
                }
                result.put("sources", sources);
                return result;
            }
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("answer", "Failed to query the AI Engine: " + e.getMessage());
            result.put("sources", Collections.emptyList());
            return result;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("answer", "Failed to get an answer from the documents.");
        result.put("sources", Collections.emptyList());
        return result;
    }

    public String chatWithDocs(String question, Long deptId, Long docId) {
        Map<String, Object> result = chatWithDocsResponse(question, deptId, docId);
        Object answer = result.get("answer");
        return answer != null ? answer.toString() : null;
    }

    public Map<String, Object> compareDocuments(File fileA, String nameA, File fileB, String nameB) {
        String url = aiEngineUrl + "/api/compare";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file_a", new FileSystemResource(fileA));
        body.add("name_a", nameA);
        body.add("file_b", new FileSystemResource(fileB));
        body.add("name_b", nameB);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                Object report = responseBody.get("report");
                if (report instanceof Map<?, ?> rawReport) {
                    Map<String, Object> typedReport = new HashMap<>();
                    rawReport.forEach((key, value) -> typedReport.put(key.toString(), value));
                    return typedReport;
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("The AI comparison service is unavailable: " + e.getMessage(), e);
        }
        throw new RuntimeException("The AI comparison service returned an invalid response.");
    }

    public String summarizeDocument(String filePath) {
        String url = aiEngineUrl + "/api/summarize";
        return sendFileRequest(url, filePath, "summary");
    }

    public Object extractDeadlines(String filePath) {
        String url = aiEngineUrl + "/api/deadlines";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new FileSystemResource(new File(filePath)));

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                return responseBody.get("deadlines");
            }
        } catch (Exception e) {
            return "Failed to extract deadlines: " + e.getMessage();
        }
        return "Failed to get deadlines.";
    }

    public String analyzeImage(String filePath, String question) {
        String url = aiEngineUrl + "/api/image-analysis";
        return sendFileAndTextRequest(url, filePath, question);
    }

    public String analyzeCircuit(String filePath, String question) {
        String url = aiEngineUrl + "/api/circuit-analysis";
        return sendFileAndTextRequest(url, filePath, question);
    }

    public List<Map<String, Object>> semanticSearch(String query, Long deptId) {
        String url = aiEngineUrl + "/api/search";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> filter = new HashMap<>();
        if (deptId != null) {
            filter.put("department_id", deptId.toString());
        }

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("query", query);
        if (!filter.isEmpty()) {
            requestBody.put("filter", filter);
        }

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                Object rawResults = responseBody.get("results");
                if (rawResults instanceof List<?> rawList) {
                    List<Map<String, Object>> typedResults = new ArrayList<>();
                    for (Object item : rawList) {
                        if (item instanceof Map<?, ?> rawMap) {
                            Map<String, Object> entry = new HashMap<>();
                            for (Map.Entry<?, ?> mapEntry : rawMap.entrySet()) {
                                if (mapEntry.getKey() != null) {
                                    entry.put(mapEntry.getKey().toString(), mapEntry.getValue());
                                }
                            }
                            typedResults.add(entry);
                        }
                    }
                    return typedResults;
                }
            }
        } catch (Exception e) {
            System.err.println("Search failed: " + e.getMessage());
        }
        return Collections.emptyList();
    }

    private String sendFileRequest(String url, String filePath, String responseKey) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new FileSystemResource(new File(filePath)));

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                Object value = responseBody.get(responseKey);
                return value != null ? value.toString() : null;
            }
        } catch (Exception e) {
            return "Error calling AI service: " + e.getMessage();
        }
        return "Failed to get results from the AI service.";
    }

    private String sendFileAndTextRequest(String url, String filePath, String question) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new FileSystemResource(new File(filePath)));
        body.add("question", question);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, MAP_RESPONSE_TYPE);
            Map<String, Object> responseBody = response.getBody();
            if (response.getStatusCode() == HttpStatus.OK && responseBody != null) {
                Object answer = responseBody.get("answer");
                return answer != null ? answer.toString() : null;
            }
        } catch (Exception e) {
            return "Error calling AI analysis: " + e.getMessage();
        }
        return "Failed to get response from AI analysis.";
    }
}
