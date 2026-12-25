# Pebble Home Assistant on your Wrist

Control your Home Assistant smart home directly from your Pebble smartwatch! This app uses WebSockets for real-time updates and control of your Home Assistant devices and entities.


![config/logo_large.png](config/logo_large.png)

## Features

- **Voice Assistant** — Control your smart home using natural voice commands with support for multiple conversation agents (Assist, ChatGPT, and more)
- **Browse by Floor & Area** — Easily find entities organized by their assigned floors and areas
- **Browse by Label** — Filter and view entities by their Home Assistant labels
- **Favorites** — Mark frequently used entities for quick access
- **Pin to Main Menu** — Pin your most important entities directly to the main menu
- **Live Updates** — Entity states update instantly in real-time via WebSocket connection
- **Auto-Close After Action** — Optionally close the app automatically after an entity action (e.g. toggle) is triggered successfully

### Improvements against [Home Assistant WS](https://github.com/skylord123/pebble-home-assistant-ws)
- **Easy Favorites Pinning** - Edit the favorites directly on the smart phone, picking from all your entities
- **Favorites Colors** - Assign colors to your favorites for easier handling
- **Built-in Settings Page** - The settings page is part of the app and gets its data directly from your phone, not from a website
- **Security** - The Home Assistant token stays on your phone and is never handed to the settings page
- **Backup and Restore** - Settings import/export for easy backup and restore
- **UI enhancements**

## Screenshots
### Pebble Watch
![Favorites](resources/screenshot-favorites.png)
![All Entities](resources/screenshot-all%20entities.jpg)
![Automations](resources/screenshot-automations.jpg)

### Smartphone (Configuration)
[![Configuration](resources/screenshot-config_resized.jpg)](resources/screenshot-config.jpg)
[![Entity Selection Filter](resources/screenshot-config-filter_resized.jpg)](resources/screenshot-config-filter.jpg)
[![Favorites](resources/screenshot-config-favorites_resized.jpg)](resources/screenshot-config-favorites.jpg)


Support
-------

If Home Assistant on your Wrist has been useful to you, consider supporting its development.
All of my projects are fully open-source and free — donations help cover time, tools, and ongoing maintenance.

The donations go to [skylord123](https://github.com/skylord123) who did the main work.

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B51BM7C)
[![Donate with PayPal](https://www.paypalobjects.com/en_US/i/btn/btn_donate_SM.gif)](https://www.paypal.com/donate/?hosted_button_id=4VS2UQWDUALXA)


## Installation

#### App Stores
You can find *Home Assistant on your Wrist* in both app stores:

- [Repebble App Store](https://apps.repebble.com/9a8d925ad40f4d6e9d436726)
- [Rebble App Store](https://apps.rebble.io/en_US/application/6a7f8941a2b290000a2e69e8)

#### Sideload

This is useful if you want to install a version not yet available on the app store for example.

1. **Download the app**:
   - Click the [Releases](https://github.com/caco3/pebble-home-assistant-on-your-wrist/releases) tab on the GitHub repository page
   - Press the `pebble.pbw` link under the release you want to start the download
   - The downloaded .pbw file is ready to be installed on your Pebble watch

2. **Install on your Pebble**:
   - **Android:** Use [rebble-sideloader](https://github.com/pebble-dev/rebble-sideloader) to side load the pbw file to your watch

If you need any assistance, feel free to join our [Discord Discussion](#join-the-discussion)

## Configuration

**You need Pebble mobile app 2.0 or later to change the settings.** Older app versions only show a note asking you to update.

After installing or updating, the Pebble app asks you to approve the app's permissions. Please accept them: without Internet access the app can't reach Home Assistant.

After installation, you'll need to configure the app to connect to your Home Assistant instance:

1. **Open the settings** for the app in the Pebble smartphone app (the watch must be connected; the watchapp starts automatically)
2. **Enter your Home Assistant details** (the token field stays empty afterwards: leave it empty to keep the stored token):
   - **URL**: Your Home Assistant URL (e.g., `https://yourhomeassistant.duckdns.org`)
   - **Access Token**: A [Long-Lived Access Token](https://www.home-assistant.io/docs/authentication/) from Home Assistant
   - **Voice Confirmation**: Enable/disable voice command confirmation
   - **Enable Voice**: Turn on/off voice assistant functionality
3. **Save**. Open the settings again to pick favorites and pinned entities

### Home Assistant Setup Requirements

- Enable the [Conversation integration](https://www.home-assistant.io/integrations/conversation/) for voice control
- Optional: Configure additional conversation agents (like ChatGPT) for enhanced voice control

## Using the App

### Main Menu

- **Voice Assistant**: Access voice controls (if enabled)
- **Favorites**: View and control favorite entities
- **Areas**: Browse entities organized by room/area
- **All Entities**: Browse all available entities by type

### Voice Control

1. Select "Voice Assistant" from the main menu
2. Press the middle button to start dictation
3. Speak your command (e.g., "Turn on the kitchen lights" or "What's the temperature outside?")
4. View the response and scroll if needed using up/down buttons
5. Long-press the middle button to change conversation agents

### Entity Control

- **Short press** on an entity to view its details and controls
- **Long press** on compatible entities (lights, switches, etc.) to toggle them directly
- For media players, use the dedicated control screen with volume and playback controls
- Add frequently used entities to favorites for quicker access

## Troubleshooting

- **Connection Issues**: Verify your Home Assistant URL and token are correct
- **Entity Not Responding**: Check that the entity is available in Home Assistant
- **Voice Commands Not Working**: Ensure the conversation integration is enabled in Home Assistant
- **App Crashes**: Try restarting your Pebble watch
- **Entity Changes Not Updating**: Adjust the refresh interval in settings

## Development

This app is built using Pebble.js and is open source. Contributions are welcome!

- **GitHub Repository**: [github.com/caco3/pebble-home-assistant-on-your-wrist](https://github.com/caco3/pebble-home-assistant-on-your-wrist)
- **Bug Reports**: Please use the GitHub issues page to report bugs
- **Feature Requests**: Feel free to suggest new features through GitHub issues

### Building From Source

This requires [pebble-tool](https://developer.repebble.com/sdk/) 5.1 or later with SDK 4.44 or later.

```bash
# Install the tool and the SDK
uv tool install --python 3.13 pebble-tool
pebble sdk install 4.44

# Clone the repository
git clone https://github.com/caco3/pebble-home-assistant-on-your-wrist.git
cd pebble-home-assistant-on-your-wrist

# Build the app
pebble build
```

To install it, enable the *Dev Connection* for your watch in the Pebble app on your phone, then either use the cloud connection:

```bash
pebble login
pebble install --cloudpebble --logs
```

or enable the *LAN developer connection* in the app and use the IP address it shows:

```bash
pebble install --phone 192.168.1.100 --logs
```

The `make docker-build` and `make docker` targets use an image with an older SDK and don't work for this version.

### Settings Page

The settings page lives in [settings-page/](settings-page/). The build combines it into a single `config-page.html`, which is bundled with the app. It asks the phone code for the settings and entities ([ConfigMessageService.js](src/js/app/ConfigMessageService.js)) and returns them when you press Save. The phone app keeps browser storage disabled on such a page, so it must not use `localStorage`.

### Releasing

1. Set the new version in `package.json` (`version`) and in [Constants.js](src/js/app/Constants.js) (`appVersion`).
2. Write the release notes in `release-notes/v<version>.md`, for example `release-notes/v1.5.md`.
3. Merge into `master`, then tag it and push the tag. The tag name must match the notes file:
   ```bash
   git tag v1.5
   git push origin v1.5
   ```
   GitHub builds the app and creates the [release](https://github.com/caco3/pebble-home-assistant-on-your-wrist/releases) with `pebble.pbw`.
4. Publish to both stores by hand, as described below.

#### Get the file to upload

Download `pebble.pbw` from the [GitHub release](https://github.com/caco3/pebble-home-assistant-on-your-wrist/releases) of the new version. Upload this file to both stores, so that everyone gets the same build.

Both stores need a version number that has not been used before. The release notes are the text in `release-notes/v<version>.md`.

#### Repebble App Store

1. Sign in to the [Developer Dashboard](https://developer.repebble.com/dashboard) and open the app.
2. Click **New Release**.
3. Upload `pebble.pbw` and paste the release notes.
4. Leave **Publish immediately** checked (uncheck it to keep the release as a draft).
5. Click **Create Release**.
6. Check the version on the [store page](https://apps.repebble.com/9a8d925ad40f4d6e9d436726).

There is no review. See the [publishing guide](https://developer.repebble.com/guides/appstore-publishing/publishing-an-app/) for more.

Instead of the dashboard, you can upload from the command line. Run this in the repository, checked out at the release tag, with the downloaded `pebble.pbw` in it:

```bash
pebble login
pebble publish --pbw pebble.pbw --is-published --release-notes "$(cat release-notes/v<version>.md)"
```

When asked for screenshots, choose **Do not upload new screenshots** to keep the existing ones.

#### Rebble App Store

1. Sign in to the [Rebble Developer Portal](https://dev-portal.rebble.io) and select the app.
2. Click **New Release**.
3. Paste the release notes into **Release Notes**.
4. Add `pebble.pbw` under **App Binary**.
5. Click **Publish release to Store**.
6. Check the version on the [store page](https://apps.rebble.io/en_US/application/6a7f8941a2b290000a2e69e8).

#### Store listings

A new release does not change the listing. Edit the description in each store when needed (Rebble: **Edit Store Listing**), and keep the requirement in it: changing the settings needs Pebble mobile app 2.0 or later.

### Obsolete: GitHub Pages Settings Page

Up to version 1.3, the settings page was a website hosted on GitHub Pages, from the [config/](config/) folder. **It is obsolete and no longer developed.** The folder is kept only because installations of those older versions still load it: don't delete or change it.

## Motivation

I recently dusted off my Pebble watch and wanted to start using it again. Controlling Home Assistant was at the top of my list of wants for a smartwatch.

While other Home Assistant applications existed, none of them offered complete device control at the time this project started. The existing voice assistant (Snowy) didn't work with Home Assistant, and the Home Assistant conversation API was only accessible via WebSockets.

Converting the entire application to use WebSockets not only enabled voice control but also provided the benefits of live event updates and access to additional endpoints not available through the REST API.

## Acknowledgements

- Thanks to the Home Assistant team for their excellent API documentation
- Special thanks to the Pebble developer community for keeping the platform alive
- Thanks to all contributors who have helped improve this application
- Thanks to [skylord123](https://github.com/skylord123) for the original work

## License

This project is licensed under the MIT License - see the LICENSE file for details.
