package com.euphoria.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContentSectionDTO {
    private Long id;
    private String sectionKey;
    private String title;
    private String content;
    private String imageUrl;
    private Integer displayOrder;
    private Boolean active;
}
