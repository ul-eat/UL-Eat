# UL Eat

Mobile app (Android and iOS) for the canteens run by the University of Lisbon's Social Services (SAS). It shows each canteen's menu and opening hours, and generates the student QR code you show at the canteen as proof that you're a ULisboa student.

UL Eat is an independent student project. It is not an official app of SAS or the University of Lisbon, and it is not run or endorsed by them.

## Showcase

| Welcome | Map | Canteen | Week's menu | Student QR code |
| :---: | :---: | :---: | :---: | :---: |
| <img src=".github/assets/01-welcome.png" alt="Welcome screen with a photo of a canteen" width="160"> | <img src=".github/assets/02-map.png" alt="Map of Lisbon with the ULisboa canteens" width="160"> | <img src=".github/assets/03-canteen.png" alt="Técnico - Alameda canteen with today's menu and the student price" width="160"> | <img src=".github/assets/04-week.png" alt="The week's menu for Técnico - Alameda" width="160"> | <img src=".github/assets/05-qr.png" alt="Student QR code screen" width="160"> |

## Ways to use the app

- **Sign in as a student** — log in with your `@edu.ulisboa.pt` account. Your login is kept in your phone's secure storage and checked with ULisboa when the app opens.
- **Continue as a guest** — access menus, opening hours and directions, with the standard meal price and no QR code.

## Your account and privacy

SAS only issues the QR code to a signed-in student, and needs a new session for each code, so the app has to remember your login:

- Your email and password are saved only on your phone, in its secure storage (Keychain on iOS, encrypted with the Keystore on Android).
- Your password is sent only to ULisboa's own login service (`id.ulisboa.pt`), over HTTPS. We have no server, so we never receive it.
- Signing out deletes both from your phone.
- Guest mode asks for no personal data.

You can check this in the code: [`user-store.ts`](src/stores/user-store.ts) saves the login and [`auth.ts`](src/services/auth.ts) sends it.

## Getting started

1. Install the dependencies

    ```bash
    npm install
    ```

2. Compile and install the development build

    ```bash
    npx expo run:android
    ```

    ```bash
    npx expo run:ios
    ```

3. After that, just start Metro and open the installed app

    ```bash
    npx expo start --dev-client
    ```

## How can you contribute? (Known issues)

- **Design:** The current design is AI-generated (we're not UI designers D:) as we focused mostly on integrating with ULisboa's systems and optimizing the app. If you're a UI designer looking to contribute to open source projects, we'd love your help!
- **QR code speed:** Generating a QR code takes a few seconds because a bug in SAS ULisboa's backend forces us to create a new session each time. For now, we use ULisboa emails because they log in faster, but we'd love to support faculty-specific ones. We're trying to contact SAS ULisboa, so if you know a developer there, let us know!
