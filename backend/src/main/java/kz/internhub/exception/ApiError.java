package kz.internhub.exception;

import java.util.List;

/** The JSON body returned for every failed request. */
public record ApiError(String error, List<String> details) {

    public static ApiError of(String error) {
        return new ApiError(error, List.of());
    }
}
