package com.euphoria.repository;

import com.euphoria.entity.ContentSection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContentSectionRepository extends JpaRepository<ContentSection, Long> {
    Optional<ContentSection> findBySectionKey(String sectionKey);
    List<ContentSection> findByActiveTrue();
    List<ContentSection> findByActiveTrueOrderByDisplayOrderAsc();
}
