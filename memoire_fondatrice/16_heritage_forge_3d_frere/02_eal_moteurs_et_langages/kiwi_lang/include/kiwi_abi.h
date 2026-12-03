#ifndef KIWI_ABI_H
#define KIWI_ABI_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct KiwiByteSlice {
    uint8_t *data;
    size_t length;
} KiwiByteSlice;

typedef union KiwiValuePayload {
    uint32_t boolean;
    int64_t i64_value;
    double f64_value;
    char *str_value;
    KiwiByteSlice bytes;
} KiwiValuePayload;

typedef struct KiwiValue {
    uint32_t tag;
    KiwiValuePayload payload;
} KiwiValue;

enum KiwiValueTag {
    KIWI_VALUE_VOID = 0,
    KIWI_VALUE_BOOL = 1,
    KIWI_VALUE_I64 = 2,
    KIWI_VALUE_F64 = 3,
    KIWI_VALUE_STRING = 4,
    KIWI_VALUE_NULL = 5,
    KIWI_VALUE_BYTES = 6
};

/* Return 0 on success; on failure returns -1 and sets kiwi_get_last_error(). */
int32_t kiwi_init_source(const char *source_utf8);

/* On failure, returns -1 and sets kiwi_get_last_error(). A non-null out_result
   is initialized to KIWI_VALUE_VOID before any other input is processed. */
int32_t kiwi_call(const char *function_name_utf8,
                  const KiwiValue *arguments,
                  size_t argument_count,
                  KiwiValue *out_result);

/* Compatibility helpers for older callers. */
int64_t kiwi_call_i64_2(const char *function_name_utf8, int64_t a, int64_t b);
char *kiwi_call_str_1(const char *function_name_utf8, const char *argument_utf8);

/* Free values returned in KiwiValue; pass the matching pointer and byte count. */
void kiwi_free_string(char *string);
void kiwi_free_bytes(uint8_t *data, size_t length);

/* The error pointer is thread-local and stays valid until another Kiwi call
   on the same thread, except kiwi_get_last_error and kiwi_version. */
const char *kiwi_get_last_error(void);
const char *kiwi_version(void);

#ifdef __cplusplus
}
#endif

#endif /* KIWI_ABI_H */
