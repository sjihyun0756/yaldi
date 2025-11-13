package com.yaldi.domain.project.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ProjectMemberActionType {
    ADDED_TO_PROJECT("ADDED_TO_PROJECT"),
    EXPULSION("EXPULSION"),
    REMOVED_FROM_PROJECT("REMOVED_FROM_PROJECT"),
    BE_PROJECT_OWNER("BE_PROJECT_OWNER"),
    WITHDRAWAL("WITHDRAWAL"),
    REJOIN("REJOIN"),
    ROLE_CHANGED("ROLE_CHANGED");

    private final String value;
}
