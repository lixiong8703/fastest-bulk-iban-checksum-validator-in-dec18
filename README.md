# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/lixiong8703/fastest-bulk-iban-checksum-validator-in-dec18/rank.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/lixiong8703/fastest-bulk-iban-checksum-validator-in-dec18/reward.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

`main.ts` validates one candidate IBAN per line from `/input/<id>.in` to `/output/<id>.out` in a single byte pass: spaces stripped, letters upper-cased, streaming mod-97 with the first four characters folded in last, and prebuilt answer strings.

Verified locally against the kit's public examples (byte-exact, two runs
identical) and against self-built harder tests: generated batches at the
top of the size range, fuzz cases checked against an independent reference
implementation, and edge cases from the brief. English task, English repo;
no network, no dependencies beyond the standard library.

## License

MIT, see `LICENSE`.
