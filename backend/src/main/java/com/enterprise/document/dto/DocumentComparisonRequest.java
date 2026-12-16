package com.enterprise.document.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DocumentComparisonRequest {
    @NotNull(message = "Document A is required")
    private Long documentAId;

    @NotNull(message = "Document B is required")
    private Long documentBId;
}
