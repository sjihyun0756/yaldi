package com.yaldi.domain.datamodel.repository;

import com.yaldi.domain.datamodel.entity.DataModelErdColumnRelation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DataModelErdColumnRelationRepository extends JpaRepository<DataModelErdColumnRelation, Long> {

    /**
     * 데이터 모델의 컬럼 관계 목록 조회
     */
    List<DataModelErdColumnRelation> findByModelKey(Long modelKey);

    /**
     * 특정 컬럼의 데이터 모델 관계 목록 조회
     */
    List<DataModelErdColumnRelation> findByColumnKey(Long columnKey);

    /**
     * 특정 컬럼과 모델의 관계 조회
     */
    Optional<DataModelErdColumnRelation> findByColumnKeyAndModelKey(Long columnKey, Long modelKey);

    /**
     * 특정 컬럼과 모델의 관계 존재 여부
     */
    boolean existsByColumnKeyAndModelKey(Long columnKey, Long modelKey);

    /**
     * 데이터 모델의 관계 삭제
     */
    void deleteByModelKey(Long modelKey);

    /**
     * 컬럼의 관계 삭제
     */
    void deleteByColumnKey(Long columnKey);
}
