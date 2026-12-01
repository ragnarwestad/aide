#!/usr/bin/env bash
# The question an uninstaller asks after listing what it removes.

# The exit status of an uninstaller the user said no to. uninstall-all.sh
# reads it to tell a tool that was kept from one that was removed.
AIDE_UNINSTALL_DECLINED=3

# Asks "Are you sure", and exits $AIDE_UNINSTALL_DECLINED with "❌ Aborted"
# on anything but y/Y.
aide_confirm_or_abort() {
  local confirm
  echo ""
  read -r -p "Are you sure you want to continue? [y/N]: " confirm
  if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
    echo ""
    echo "❌ Aborted"
    exit "$AIDE_UNINSTALL_DECLINED"
  fi
  echo ""
}
