package com.yaldi.domain.erd.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class RelationTypeConverter implements AttributeConverter<RelationType, String> {

    @Override
    public String convertToDatabaseColumn(RelationType relationType) {
        if (relationType == null) {
            return null;
        }
        return relationType.getValue();
    }

    @Override
    public RelationType convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        for (RelationType relationType : RelationType.values()) {
            if (relationType.getValue().equals(dbData)) {
                return relationType;
            }
        }

        throw new IllegalArgumentException("Unknown relation_type value: " + dbData);
    }
}
