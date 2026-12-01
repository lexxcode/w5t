# Phone checklist

What to check on real phones before a release. The browser pane on a computer can't install the
app, keep a phone screen on or vibrate, so these checks need a phone.

## Before you start

The phone must open the app over HTTPS. A service worker and installing both need a secure
address, and a plain `http://192.168.…` address on the local network is not one. Use the deployed
copy at <https://lexxcode.github.io/w5t/>, which every push to `master` updates.

## Android, Chrome

1. Open the app. Chrome's menu offers **Install app** (or **Add to Home screen**).
2. Install it. The home screen icon is the cobalt square with the bar and five sets, filling the
   whole icon shape without white edges.
3. Open it from the home screen. It opens in its own window with no address bar, in portrait.
4. Start a workout and leave the phone alone for longer than its screen timeout. The screen stays
   on.
5. Let a rest run out. The phone vibrates twice, and the screen shows **Time for the next set**.
6. Stop the workout. The screen turns off again after the usual timeout.
7. Turn on airplane mode and reopen the app. It opens, and a whole workout works.
8. Reopen the app with the network back on after a new release. It shows the new version, at the
   latest after a second launch.

## iPhone, Safari

1. Open the app, tap **Share**, then **Add to Home Screen**. The suggested name is **w5t**.
2. The icon on the home screen is the cobalt square with rounded corners added by iOS.
3. Open it from the home screen. It opens full screen; the time and battery stay readable above
   the app, and the tab bar clears the home indicator.
4. Start a workout and leave the phone alone for longer than Auto-Lock. The screen stays on.
5. Let a rest run out. iPhone doesn't vibrate for web apps; the screen shows **Time for the next
   set**.
6. Turn on airplane mode and reopen the app. It opens, and a whole workout works.
7. Rotate the phone during a workout. Note whether the app stays in portrait: iOS may ignore the
   manifest's orientation, and then the layout must still read well in landscape.

## Both

- Close the app during a rest and reopen it. The workout continues, and the countdown matches the
  time that passed.
- Change the language in Settings, close and reopen. The chosen language stays.
- Switch the phone between light and dark mode. The app follows.
