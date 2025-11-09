package com.yaldi.domain.version.support;

import com.yaldi.domain.version.dto.ColumnSchema;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.stereotype.Component;

import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.TimeUnit;


@Slf4j
@Component
@RequiredArgsConstructor
public class MockDataValueGenerator {

    /**
     * 컬럼 값 생성 (PK, FK 제외)
     */
    public Object generateColumnValue(
            Faker faker,
            ColumnSchema column,
            int rowIndex,
            Long currentTableKey,
            List<com.yaldi.domain.version.dto.RelationSchema> relations,
            Map<Long, List<Object>> generatedPKs,
            Set<String> uniqueValues
    ) {
        // 1. PK 처리
        if (Boolean.TRUE.equals(column.getIsPrimaryKey())) {
            return generatePrimaryKeyValue(faker, column, rowIndex);
        }

        // 2. FK 처리
        if (Boolean.TRUE.equals(column.getIsForeignKey())) {
            return generateForeignKeyValue(faker, currentTableKey, relations, generatedPKs);
        }

        // 3. DEFAULT 값
        if (column.getDefaultValue() != null && !column.getDefaultValue().isEmpty()) {
            return parseDefaultValue(column.getDefaultValue(), column.getDataType());
        }

        // 4. 논리명 기반 생성
        Object value = generateByLogicalName(faker, column);

        // 5. UNIQUE 제약
        if (Boolean.TRUE.equals(column.getIsUnique()) && value != null) {
            value = ensureUniqueValue(faker, column, value, uniqueValues);
        }

        // 6. NOT NULL 체크
        if (Boolean.FALSE.equals(column.getIsNullable()) && value == null) {
            value = getDefaultValueForType(column.getDataType());
        }

        return value;
    }

    /**
     * PK 값 생성
     */
    private Object generatePrimaryKeyValue(Faker faker, ColumnSchema column, int rowIndex) {
        if (Boolean.TRUE.equals(column.getIsIncremental())) {
            // AUTO_INCREMENT PK
            return rowIndex + 1;
        } else {
            // 비 AUTO_INCREMENT PK - 데이터 타입에 따라 생성
            String dataType = column.getDataType().toUpperCase();
            switch (dataType) {
                case "VARCHAR":
                case "TEXT":
                case "CHAR":
                    return UUID.randomUUID().toString();
                case "INTEGER":
                case "INT":
                    return faker.number().numberBetween(10000, 99999999);
                case "BIGINT":
                    return (long) faker.number().numberBetween(10000, 99999999);
                default:
                    return rowIndex + 1;
            }
        }
    }

    /**
     * FK 값 생성
     */
    private Object generateForeignKeyValue(
            Faker faker,
            Long currentTableKey,
            List<com.yaldi.domain.version.dto.RelationSchema> relations,
            Map<Long, List<Object>> generatedPKs
    ) {
        Long parentTableKey = findParentTableKey(currentTableKey, relations);
        if (parentTableKey != null) {
            List<Object> parentPKs = generatedPKs.get(parentTableKey);

            if (parentPKs == null || parentPKs.isEmpty()) {
                log.warn("부모 테이블({})의 데이터가 아직 생성되지 않았습니다", parentTableKey);
                return 1; // 기본값
            }

            return parentPKs.get(faker.random().nextInt(parentPKs.size()));
        }
        return 1; // 부모 테이블을 찾지 못한 경우 기본값
    }

    /**
     * UNIQUE 제약 보장
     */
    private Object ensureUniqueValue(
            Faker faker,
            ColumnSchema column,
            Object value,
            Set<String> uniqueValues
    ) {
        String strValue = value.toString();
        int attempts = 0;
        while (uniqueValues.contains(strValue) && attempts < 100) {
            value = generateByLogicalName(faker, column);
            strValue = value != null ? value.toString() : null;
            attempts++;
        }
        if (strValue != null) {
            uniqueValues.add(strValue);
        }
        return value;
    }

    /**
     * FK 부모 테이블 찾기
     */
    private Long findParentTableKey(Long childTableKey, List<com.yaldi.domain.version.dto.RelationSchema> relations) {
        if (relations == null) {
            return null;
        }
        return relations.stream()
                .filter(r -> r.getFromTableKey() != null && r.getFromTableKey().equals(childTableKey))
                .map(com.yaldi.domain.version.dto.RelationSchema::getToTableKey)
                .findFirst()
                .orElse(null);
    }

    /**
     * 논리명 기반 데이터 생성
     */
    public Object generateByLogicalName(Faker faker, ColumnSchema column) {
        String logicalName = column.getLogicalName();

        if (logicalName == null) return generateByDataType(faker, column);

        String lowerName = logicalName.toLowerCase();

        // 논리명 기반 매칭 (우선순위 높은 것부터)
        // 1. 사용자/계정 정보
        if (lowerName.contains("이메일") || lowerName.contains("email")) {
            return faker.internet().emailAddress();
        } else if (lowerName.contains("비밀번호") || lowerName.contains("password")) {
            return faker.internet().password(8, 16);
        } else if (lowerName.contains("아이디") || lowerName.contains("userid") || lowerName.contains("username")) {
            return faker.internet().username();
        }

        // 2. 이름 관련
        else if (lowerName.contains("이름") && !lowerName.contains("회사") && !lowerName.contains("부서")) {
            return faker.name().fullName();
        } else if (lowerName.contains("성명")) {
            return faker.name().fullName();
        } else if (lowerName.contains("명") && lowerName.length() <= 3) {
            return faker.name().fullName();
        }

        // 3. 회사/조직 정보
        else if (lowerName.contains("회사") || lowerName.contains("company")) {
            return faker.company().name();
        } else if (lowerName.contains("부서") || lowerName.contains("department")) {
            return pickRandom(Arrays.asList("개발팀", "영업팀", "마케팅팀", "인사팀", "총무팀", "기획팀"));
        } else if (lowerName.contains("직급") || lowerName.contains("직책") || lowerName.contains("position")) {
            return pickRandom(Arrays.asList("사원", "대리", "과장", "차장", "부장", "이사"));
        }

        // 4. 연락처
        else if (lowerName.contains("전화") || lowerName.contains("휴대폰") || lowerName.contains("phone")) {
            return faker.phoneNumber().cellPhone();
        }

        // 5. 주소 관련
        else if (lowerName.contains("주소") || lowerName.contains("address")) {
            return faker.address().fullAddress();
        } else if (lowerName.contains("도시") || lowerName.contains("city")) {
            return faker.address().city();
        } else if (lowerName.contains("국가") || lowerName.contains("country")) {
            return faker.address().country();
        } else if (lowerName.contains("우편번호") || lowerName.contains("zipcode") || lowerName.contains("postal")) {
            return faker.address().zipCode();
        }

        // 6. 인터넷/웹
        else if (lowerName.contains("url") || lowerName.contains("링크") || lowerName.contains("웹사이트")) {
            return faker.internet().url();
        } else if (lowerName.contains("ip") || lowerName.contains("아이피")) {
            return faker.internet().ipV4Address();
        } else if (lowerName.contains("도메인") || lowerName.contains("domain")) {
            return faker.internet().domainName();
        }

        // 7. 숫자 관련
        else if (lowerName.contains("나이") || lowerName.contains("age")) {
            return faker.number().numberBetween(18, 80);
        } else if (lowerName.contains("가격") || lowerName.contains("금액") || lowerName.contains("price") || lowerName.contains("amount")) {
            return faker.number().numberBetween(1000, 1000000);
        } else if (lowerName.contains("수량") || lowerName.contains("quantity")) {
            return faker.number().numberBetween(1, 100);
        } else if (lowerName.contains("점수") || lowerName.contains("score")) {
            return faker.number().numberBetween(0, 100);
        }

        // 8. 상태/분류
        else if (lowerName.contains("상태") || lowerName.contains("status")) {
            return pickRandom(Arrays.asList("활성", "비활성", "대기", "완료", "진행중"));
        } else if (lowerName.contains("카테고리") || lowerName.contains("분류") || lowerName.contains("category")) {
            return pickRandom(Arrays.asList("일반", "중요", "긴급", "보류"));
        } else if (lowerName.contains("성별") || lowerName.contains("gender")) {
            return pickRandom(Arrays.asList("남", "여", "기타"));
        }

        // 9. 텍스트 콘텐츠
        else if (lowerName.contains("제목") || lowerName.contains("title")) {
            return faker.lorem().sentence(5);
        } else if (lowerName.contains("내용") || lowerName.contains("본문") || lowerName.contains("content")) {
            return faker.lorem().paragraph();
        } else if (lowerName.contains("설명") || lowerName.contains("description") || lowerName.contains("비고")) {
            return faker.lorem().sentence(10);
        } else if (lowerName.contains("코멘트") || lowerName.contains("comment")) {
            return faker.lorem().sentence(7);
        }

        // 10. 날짜/시간
        else if (lowerName.contains("일시") || lowerName.contains("날짜") || lowerName.contains("date")) {
            return faker.date().past(365, TimeUnit.DAYS);
        } else if (lowerName.contains("시간") || lowerName.contains("time")) {
            return faker.date().past(1, TimeUnit.DAYS);
        }

        // 11. 기타
        else if (lowerName.contains("코드") || lowerName.contains("code")) {
            return faker.code().asin();
        } else if (lowerName.contains("색상") || lowerName.contains("color")) {
            return faker.color().name();
        }

        // 폴백: 데이터 타입 기반 생성
        return generateByDataType(faker, column);
    }

    /**
     * 데이터 타입 기반 생성
     */
    public Object generateByDataType(Faker faker, ColumnSchema column) {
        String dataType = column.getDataType().toUpperCase();
        List<String> dataDetail = column.getDataDetail();

        try {
            switch (dataType) {
                case "VARCHAR":
                case "TEXT":
                case "CHAR":
                case "LONGTEXT":
                case "MEDIUMTEXT":
                case "TINYTEXT":
                    int maxLength = (dataDetail != null && !dataDetail.isEmpty())
                            ? Integer.parseInt(dataDetail.get(0)) : 50;
                    return faker.lorem().characters(5, Math.min(maxLength, 50));

                case "INTEGER":
                case "INT":
                    return faker.number().numberBetween(1, 10000);

                case "TINYINT":
                    return faker.number().numberBetween(0, 127);

                case "SMALLINT":
                    return faker.number().numberBetween(1, 32767);

                case "MEDIUMINT":
                    return faker.number().numberBetween(1, 8388607);

                case "BIGINT":
                    return (long) faker.number().numberBetween(1, 100000);

                case "DECIMAL":
                case "NUMERIC":
                    int scale = (dataDetail != null && dataDetail.size() > 1)
                            ? Integer.parseInt(dataDetail.get(1)) : 2;
                    return faker.number().randomDouble(scale, 0, 100000);

                case "FLOAT":
                case "REAL":
                    return faker.number().randomDouble(2, 0, 10000);

                case "DOUBLE":
                    return faker.number().randomDouble(4, 0, 100000);

                case "BOOLEAN":
                case "BOOL":
                case "BIT":
                    return faker.bool().bool();

                case "DATE":
                    return faker.date().past(365, TimeUnit.DAYS);

                case "TIMESTAMP":
                case "DATETIME":
                    return faker.date().past(365, TimeUnit.DAYS);

                case "TIME":
                    SimpleDateFormat timeFormat = new SimpleDateFormat("HH:mm:ss");
                    return timeFormat.format(faker.date().past(1, TimeUnit.DAYS));

                case "YEAR":
                    return faker.number().numberBetween(1970, 2030);

                case "JSON":
                    return "{\"key\": \"" + faker.lorem().word() + "\"}";

                case "ENUM":
                case "SET":
                    // ENUM/SET은 dataDetail에 허용 값 목록이 들어있음
                    if (dataDetail != null && !dataDetail.isEmpty()) {
                        return pickRandom(dataDetail);
                    }
                    return null;

                default:
                    return null;
            }
        } catch (NumberFormatException e) {
            log.warn("데이터 타입 상세 정보 파싱 실패: {}, 기본값 사용", dataType);
            return null;
        }
    }

    /**
     * DEFAULT 값 파싱
     */
    public Object parseDefaultValue(String defaultValue, String dataType) {
        if ("CURRENT_TIMESTAMP".equalsIgnoreCase(defaultValue)) {
            return new Date();
        }
        return defaultValue;
    }

    /**
     * 데이터 타입별 기본값
     */
    public Object getDefaultValueForType(String dataType) {
        switch (dataType.toUpperCase()) {
            case "VARCHAR":
            case "TEXT":
            case "CHAR":
            case "LONGTEXT":
            case "MEDIUMTEXT":
            case "TINYTEXT":
                return "";
            case "INTEGER":
            case "INT":
            case "TINYINT":
            case "SMALLINT":
            case "MEDIUMINT":
            case "BIGINT":
                return 0;
            case "DECIMAL":
            case "NUMERIC":
            case "FLOAT":
            case "DOUBLE":
            case "REAL":
                return 0.0;
            case "BOOLEAN":
            case "BOOL":
            case "BIT":
                return false;
            case "DATE":
            case "TIMESTAMP":
            case "DATETIME":
                return new Date();
            case "TIME":
                SimpleDateFormat timeFormat = new SimpleDateFormat("HH:mm:ss");
                return timeFormat.format(new Date());
            case "YEAR":
                return 2025;
            case "JSON":
                return "{}";
            case "ENUM":
            case "SET":
                return null; // ENUM/SET은 dataDetail이 필요하므로 기본값 없음
            default:
                return null;
        }
    }

    /**
     * 랜덤 선택 유틸리티
     */
    private <T> T pickRandom(List<T> list) {
        return list.get(new Random().nextInt(list.size()));
    }
}
