# Installing APSillyTools

English | [Français](INSTALL.fr.md)

## 1. Install from SillyTavern

1. Open the **Extensions** menu (the cubes icon at the top).
2. Click **Install extension**.
3. Paste this address and confirm:

   ```
   https://github.com/Alecent/APSillyTools
   ```

SillyTavern may warn you that this is a third-party extension: accept to continue.

If you cannot use this button, see [Manual installation](#manual-installation).

## 2. Check that the extension is active

1. Open the **Extensions** menu (the cubes icon at the top).
2. Click **Manage extensions**.
3. `APSillyTools` should be in the list, with its box checked.

## 3. Test

Type this in the message box of a chat, then send it:

```
/echo {{chancerandom:50,sword,30,bow,20,dagger}}
```

A notification shows the drawn object. Run the command several times: the result varies, and "sword" comes up about half the time.

For the stable draw:

```
/echo {{chancepick:50,sword,30,bow,20,dagger}}
```

The result is the same every time. Run `/reroll-pick`, then try again: it may change.

For the choice based on a value, which should show "average":

```
/echo {{ifselect::15::>=20::strong::>=10::average::weak}}
```

To see an error:

```
/echo {{chancepick:red,green}}
```

A red "APSillyTools" notification should appear.

## Update

Open **Manage extensions**: a download button appears next to APSillyTools when a new version is available.

## Uninstall

Click the trash button next to APSillyTools in **Manage extensions**. You can also just uncheck the extension to disable it.

## Manual installation

1. On [the GitHub page](https://github.com/Alecent/APSillyTools), click **Code**, then **Download ZIP**.
2. Unzip the file and rename the `APSillyTools-main` folder to `APSillyTools`.
3. Copy it into the extensions folder of your SillyTavern user. `default-user` is the default name:

   ```
   SillyTavern/data/default-user/extensions/
   ```

4. Check that `manifest.json` is exactly here. Windows sometimes creates a duplicate folder:

   ```
   SillyTavern/data/default-user/extensions/APSillyTools/manifest.json
   ```

5. Reload the page with `Ctrl + F5`.

To update, replace the folder with the new version. A manual installation is not updated by SillyTavern.

## Troubleshooting

**The extension is not in the list.** Reload the page with `Ctrl + F5`. After a manual installation, check the location of the folder.

**The text `{{chancepick...}}` is displayed as is.** The extension is unchecked, or the new macro engine is disabled. In **User Settings**, check **Experimental Macro Engine**, then reload the page.

**Anything else.** Open the browser console with `F12`, "Console" tab, and look for lines containing `APSillyTools`. On load, you should see `[APSillyTools] 3 macros registered.`
