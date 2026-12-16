package com.enterprise.document.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentComparisonResponse {
    private String documentA;
    private String documentB;
    private Double similarityScore;
    private String executiveSummary;
    private List<ComparisonFinding> similarities;
    private List<ComparisonFinding> differences;
    private List<ComparisonFinding> addedContent;
    private List<ComparisonFinding> removedContent;
    private List<ComparisonFinding> modifiedContent;
    private List<ComparisonFinding> importantFindings;
}
