# Your first Paddock Cameras change

Start a branch for one change and link the issue in your draft pull request.
For a map of the Lua code and the frame loop, see [AGENTS.md](AGENTS.md).

## Check your setup

1. If already installed, back up `paddock_cameras.ini` outside the checkout. Follow
   the [installation instructions](README.md#install). There is no build step.
2. Start an Assetto Corsa session and add **Paddock OS: T-Cam** to a visible
   OBS scene. Confirm that it follows the focused car. CSP renders a source
   only while OBS uses it.
3. In the [editor](apps/lua/paddock_cameras/web/editor.html), open the
   **installed** app folder in Chrome or Edge. Change T-Cam's FOV and save.
   The framing should change in OBS without restarting the session. Restore
   the original value, save again and check that the view returns.

## Test the part you changed

Edit the checkout and copy the changed files into
`assettocorsa/apps/lua/paddock_cameras/`. Keep personal settings and
`_backup/` out of the commit.

| Change | Manual check |
|---|---|
| Lua | Reload via CSP's *Lua Debug* app. For render options, resize the source in OBS or restart the session. |
| Camera motion | Watch Helicopter Cam alone, then alongside Stream in the same scene. Adding Stream should leave the helicopter's response speed unchanged. Route dynamic updates through `solve()` once per tick. |
| Configuration key | Update the shipped INI, Lua loader and editor together. Save, reopen the file and verify both the saved value and its effect in OBS. |
| Director rule | Try inputs on either side of the threshold in the editor's tester. It uses km/h, while the INI uses m/s. For `SPEED_MIN=25`, try 85 and 95 km/h around the 90 km/h threshold. Check which rule wins, then verify the cut in Stream with the configured minimum shot time and urgent cameras in mind. |

## Hand off for review

Describe the expected and observed behaviour, the checks you ran and anything
you could not test. For a visual change, include a short before-and-after
clip if possible. A Lua 5.1 syntax check alone cannot verify CSP or OBS.
