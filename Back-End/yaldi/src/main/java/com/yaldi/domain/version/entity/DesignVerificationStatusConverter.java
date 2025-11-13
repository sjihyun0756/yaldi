package com.yaldi.domain.version.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class DesignVerificationStatusConverter implements AttributeConverter<DesignVerificationStatus, String> {

    @Override
    public String convertToDatabaseColumn(DesignVerificationStatus status) {
        if (status == null) {
            return null;
        }
        return status.getValue();
    }

    @Override
    public DesignVerificationStatus convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        for (DesignVerificationStatus status : DesignVerificationStatus.values()) {
            if (status.getValue().equals(dbData)) {
                return status;
            }
        }

        throw new IllegalArgumentException("Unknown design_verification_status_type value: " + dbData);
    }
}
