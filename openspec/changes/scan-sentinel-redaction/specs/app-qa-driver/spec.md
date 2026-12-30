# Spec Delta

## MODIFIED Requirements

### Requirement: The evidence scan reports leaking files by name only
The scan command SHALL search a file or folder for the JWT prefix `eyJ` (in a binary file, followed by ten base64url characters), the configured sentinels, and, when credentials are configured, each password anywhere and each username where neither neighbour is an ASCII letter or digit, raw, JSON-escaped and XML-escaped. A configured value of fewer than six UTF-8 bytes SHALL be searched in text files only, because so short a byte run occurs by chance in compressed image data. When credentials are configured, a file whose path relative to the scanned folder holds a password or username, matched the same way, SHALL match whatever its contents. It SHALL never follow or read a symbolic link or any other entry that is neither a regular file nor a folder, the scanned path itself included: it SHALL print each such entry's path as not scanned and exit 2, after printing the matches. On standard output it SHALL print only matching and not-scanned paths; on standard error it SHALL name the credentials file it uses, or say why it cannot scan. In every line it prints on either stream once the configuration is loaded, it SHALL replace by `[redacted]` each configured sentinel, also when no credentials file can be read, and each credential value it searches for, or, when the file `--credentials` names cannot be read, each value the configured accounts have in the configured credentials file. It SHALL exit 1 on a match, 0 on none, 2 when it is not called with exactly one path, a path or the credentials file cannot be read, the credentials file holds no configured value, `--credentials` is given without a credentials section, or an entry was not scanned.

#### Scenario: One leaking file
- **WHEN** a folder holds a clean log and a log containing account 1's password
- **THEN** the scan prints only the second log's path and exits 1

#### Scenario: No credentials configured
- **WHEN** the configuration has no credentials section and a folder holds a clean log and a log containing a token
- **THEN** the scan prints only the second log's path and exits 1

#### Scenario: Short value in a binary file
- **WHEN** a folder holds a binary file whose only configured value is a three-letter username between two bytes that are neither letters nor digits, and a binary file holding account 2's password
- **THEN** the scan prints only the second file's path and exits 1

#### Scenario: Credentials file below a sentinel folder
- **WHEN** a clean folder is scanned with a readable credentials file whose folder name holds a configured sentinel
- **THEN** the scan prints on standard error the line `credentials: ` with that path, the sentinel replaced by `[redacted]`, prints nothing on standard output and exits 0

#### Scenario: Unreadable credentials file below a sentinel folder
- **WHEN** `--credentials` names a missing file whose folder name holds a configured sentinel
- **THEN** the scan prints that it cannot read the credentials file, with the sentinel in its path replaced by `[redacted]`, and exits 2

#### Scenario: Credentials file without a configured value below a sentinel folder
- **WHEN** `--credentials` names a readable file that holds none of the configured keys and whose folder name holds a configured sentinel
- **THEN** the scan prints that the file holds no configured credential value, with the sentinel in its path replaced by `[redacted]`, and exits 2

#### Scenario: Configuration without a credentials section below a sentinel folder
- **WHEN** `--credentials` is given with a configuration that has no credentials section and whose folder name holds a sentinel it configures
- **THEN** the scan prints that `--credentials` needs a credentials section, with the sentinel in the configuration's path replaced by `[redacted]`, and exits 2

#### Scenario: Usage line
- **WHEN** the scan is called without a path and a configured sentinel is a word of its usage line
- **THEN** the usage line shows `[redacted]` in place of that word and the scan exits 2

#### Scenario: Password in the path of an unreadable credentials file
- **WHEN** the configured credentials file is readable and `--credentials` names a missing file whose path holds account 1's password and a configured sentinel
- **THEN** the scan prints both as `[redacted]` and exits 2

#### Scenario: Negative control
- **WHEN** a scanned file contains account 2's password, only a token, only a configured sentinel, or account 1's username between a slash and a space, a clean file's name holds account 1's password, a matching file's name holds a configured sentinel, the path of a credentials file that is used, unreadable or without a configured value holds a configured sentinel, the scanned folder holds, or the scanned path is, a symbolic link to a file holding a token, or a binary file's only configured value has fewer than six bytes
- **THEN** exiting 0 or 1 where a link was not scanned, reading the link's target, printing the password, the username, the token or the sentinel, or printing that binary file's path, MUST fail this requirement
