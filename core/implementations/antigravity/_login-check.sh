#!/usr/bin/env bash
# _login-check.sh - Sourced by install.sh: reports whether agy is signed in
# where a step can read it.
#
# agy keeps its Google sign-in in the macOS login keychain, which no step may
# read, unless it believes it runs over SSH: then it keeps it in
# ~/.gemini/antigravity-cli/antigravity-oauth-token, the file a step is given.
# `agy models` lists the models when signed in and asks for a sign-in when
# not; asked with SSH_CONNECTION set, it reads that file.

ANTIGRAVITY_LOGIN_ENV="SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true"

report_antigravity_login() {
  if ! command -v agy &> /dev/null; then
    echo "   ⏭️  Antigravity is not installed, so its sign-in was not checked"
    return 0
  fi
  if SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true agy models < /dev/null > /dev/null 2>&1; then
    echo "   ✅ Signed in where a step can read it"
  else
    echo "   ⚠️  Not signed in where a step can read it — run: $ANTIGRAVITY_LOGIN_ENV agy acp --login"
  fi
}
