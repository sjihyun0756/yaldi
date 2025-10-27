package ssafy.yaldi.response.status;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorStatus {

    /*
    =========================================================================
    Common (공통)
    =========================================================================
    */
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON500", "서버 에러, 관리자에게 문의 바랍니다."),
    BAD_REQUEST(HttpStatus.BAD_REQUEST, "COMMON400", "잘못된 요청입니다."),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "COMMON401", "로그인 인증이 필요합니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "COMMON403", "금지된 요청입니다."),

    /*
    =========================================================================
    Member (4000번대)
    =========================================================================
    */
    MEMBER_NOT_EXIST(HttpStatus.NOT_FOUND, "MEMBER4000", "입력하신 회원이 존재하지 않습니다."),
    MEMBER_DUPLICATE_BY_EMAIL(HttpStatus.BAD_REQUEST, "MEMBER4001", "이메일이 중복됩니다."),
    MEMBER_NOT_REGISTERED_BY_GOOGLE(HttpStatus.BAD_REQUEST, "MEMBER4002", "신규 유저입니다. 회원가입이 필요합니다."),
    MEMBER_DUPLICATE_BY_NICKNAME(HttpStatus.BAD_REQUEST, "MEMBER4003", "닉네임이 중복됩니다."),

    /*
    =========================================================================
    Auth (4010~4030번대)
    =========================================================================
    */
    INVALID_ACCESSTOKEN(HttpStatus.UNAUTHORIZED, "AUTH4010", "유효하지 않은 accessToken입니다."),
    GOOGLE_USERINFO_FETCH_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH4011", "Google 사용자 정보를 가져오는 데 실패했습니다."),
    GOOGLE_TOKEN_RESPONSE_NULL(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH4012", "Google 토큰 응답이 없습니다."),
    GOOGLE_ACCESS_TOKEN_NULL(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH4013", "Google accessToken이 비어 있습니다."),
    GOOGLE_USERINFO_NULL(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH4014", "Google 사용자 정보 응답이 비어 있습니다."),
    GOOGLE_USERINFO_INCOMPLETE(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH4015", "Google 사용자 정보가 불완전합니다."),
    GOOGLE_INVALID_IDTOKEN(HttpStatus.UNAUTHORIZED, "AUTH4016", "유효하지 않은 IdToken입니다."),
    INVALID_REFRESHTOKEN(HttpStatus.FORBIDDEN, "AUTH4030", "유효하지 않은 refreshToken입니다."),

    /*
    =========================================================================
    PiggyBank (5000번대)
    =========================================================================
    */
    PIGGYBANK_NOT_EXIST(HttpStatus.NOT_FOUND, "PIGGYBANK5000", "존재하지 않는 저금통입니다."),
    PIGGYBANK_FORBIDDEN(HttpStatus.FORBIDDEN, "PIGGYBANK5001", "본인 소유의 저금통이 아닙니다."),
    PIGGYBANK_INVALID_GOAL(HttpStatus.BAD_REQUEST, "PIGGYBANK5002", "목표 금액이 올바르지 않습니다."),
    PIGGYBANK_ALREADY_CLOSED(HttpStatus.BAD_REQUEST, "PIGGYBANK5003", "이미 종료된 저금통입니다."),
    PIGGYBANK_INVALID_TYPE(HttpStatus.BAD_REQUEST, "PIGGYBANK5004", "올바르지 않은 종료 타입입니다. (DONE 또는 GIVE_UP)"),
    USER_HAVE_NO_PIGGYBANK(HttpStatus.BAD_REQUEST,"PIGGYBANK5005","해당 유저가 가진 활성된 저금통이 없습니다."),

    /*
    =========================================================================
    Consumption (6000번대)
    =========================================================================
    */
    CONSUMPTION_INVALID_AMOUNT(HttpStatus.BAD_REQUEST, "CONSUMPTION6000", "올바르지 않은 소비 금액입니다."),
    CONSUMPTION_INVALID_DATE(HttpStatus.BAD_REQUEST, "CONSUMPTION6001", "날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)"),
    CONSUMPTION_NOT_FOUND_BY_DATE(HttpStatus.NOT_FOUND, "CONSUMPTION6002", "해당 날짜에 소비 내역이 존재하지 않습니다."),
    CONSUMPTION_INVALID_YEAR_MONTH(HttpStatus.BAD_REQUEST, "CONSUMPTION6003", "연도 또는 월 형식이 올바르지 않습니다."),
    CONSUMPTION_NOT_FOUND_BY_MONTH(HttpStatus.NOT_FOUND, "CONSUMPTION6004", "해당 월에 소비 내역이 존재하지 않습니다."),
    CONSUMPTION_INVALID_YMD(HttpStatus.BAD_REQUEST, "CONSUMPTION6005", "연/월/일 형식이 올바르지 않습니다."),
    CONSUMPTION_NOT_FOUND_BY_CATEGORY(HttpStatus.NOT_FOUND, "CONSUMPTION6006", "해당 날짜에 카테고리별 소비 내역이 존재하지 않습니다."),
    CONSUMPTION_INVALID_TYPE(HttpStatus.BAD_REQUEST, "CONSUMPTION6007", "올바르지 않은 결제 타입입니다. (CASH, CARD, TRANSFER)"),

    /*
    =========================================================================
    Report (7000번대)
    =========================================================================
     */
    DAILY_REPORT_NOT_EXIST(HttpStatus.BAD_REQUEST, "REPORT7000", "해당 날짜의 리포트가 없습니다.");
    private final HttpStatus httpStatus;
    private final String code;
    private final String message;
}
