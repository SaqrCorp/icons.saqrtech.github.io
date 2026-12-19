# Security policy

Saqr Icons ships SVG files, an icon font, React and Svelte packages and the
catalogue website. A security problem here is most likely in the packages, the
generators or the website.

## Reporting a vulnerability

**Do not open a public issue, pull request or discussion for a security
problem.**

Report it privately, in either of these ways:

- Email **security@saqrcorp.tech** with "SECURITY" in the subject line.
- On GitHub: open the repository's [**Security** tab](https://github.com/SaqrCorp/icons.saqrtech.github.io/security),
  choose **Report a vulnerability**
  ([direct link](https://github.com/SaqrCorp/icons.saqrtech.github.io/security/advisories/new))
  and fill in the advisory form.

Include what the problem is and its impact, the affected package version or
commit, the steps to reproduce, and anything else that helps.

## What happens next

| Step                                            | Target                   |
| ----------------------------------------------- | ------------------------ |
| Acknowledge the report                          | 3 working days           |
| Confirm or reject the issue, with a planned fix | 14 days                  |
| Publish the fix and a GitHub Security Advisory  | As soon as the fix ships |

We credit you in the advisory unless you prefer to stay anonymous. Please give
us a reasonable time to publish a fix before you disclose the issue publicly:
by default, 90 days after the report or the release of the fix, whichever
comes first.

## Supported versions

Security fixes are made on `main`. Only the newest release of each package is
supported.
