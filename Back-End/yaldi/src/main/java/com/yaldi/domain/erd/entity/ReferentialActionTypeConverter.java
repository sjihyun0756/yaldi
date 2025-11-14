package com.yaldi.domain.erd.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ReferentialActionTypeConverter implements AttributeConverter<ReferentialActionType, String> {

    @Override
    public String convertToDatabaseColumn(ReferentialActionType actionType) {
        if (actionType == null) {
            return null;
        }
        return actionType.getValue();
    }

    @Override
    public ReferentialActionType convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        for (ReferentialActionType actionType : ReferentialActionType.values()) {
            if (actionType.getValue().equals(dbData)) {
                return actionType;
            }
        }

        throw new IllegalArgumentException("Unknown referential_action_type value: " + dbData);
    }
}
