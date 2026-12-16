package com.enterprise.document.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class AiResponse {
    private String answer;
    private boolean fileIndexed;
    @Builder.Default
    private List<String> sources = List.of();
}
