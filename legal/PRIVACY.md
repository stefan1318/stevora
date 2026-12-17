# STEVORA - политика за поверителност

Версия от 17 декември 2026 г. Отнася се за STEVORA OS (от версия 2.0.7), STEVORA за Android и STEVORA за iOS.

**Кой отговаря:** Стефан Божидаров Георгиев, stephan.georgiev13@gmail.com. Пишете на този адрес за въпроси и искания.

## 1. Накратко
STEVORA работи на вашето оборудване, в дома ви. **Днес** облачната услуга STEVORA Cloud още не работи: ние не държим акаунти и **не получаваме** вашите данни (имена, устройства, стаи, снимки, местоположение, записи, пароли) и системата не изпраща доклади за ползване, здраве или грешки нито към нас, нито към Home Assistant. Планираме да пуснем STEVORA Cloud (очаква се от март 2027 г.); какво ще обработва тя е описано в раздел 5. Преди да се изпрати каквото и да е към нея, системата ще ви покаже тази политика и ще поиска приемането ѝ отново.

## 2. Какво се пази и къде
Всичко за дома ви (потребители, настройки, стаи, устройства, история, резервни копия, записът, че сте приели условията) се пази **само на вашето устройство** и в приложенията на вашите телефони. Изтрива се, когато изтриете системата или нейните данни. Данните в облака (раздел 5), след като заработи, се изтриват от системата ви с изтриване на профила или дома. Пазете собствено резервно копие извън устройството.

## 3. С кого системата се свързва сама
- **GitHub** (`stefan1318/stevora-os-updates`): проверка и изтегляне на ъпдейти на системата. GitHub вижда IP адреса на връзката ви и версията, която искате. Не изпращаме идентификатори на дома.
- **Страница за вход на iOS** (`stefan1318/stevora-auth` в GitHub): приложението за iOS я зарежда при вход. GitHub вижда IP адреса ви.
- **OpenStreetMap** (`tile.openstreetmap.org`): плочките на картата, само когато отворите карта. Те виждат IP адреса ви и адреса на вашия STEVORA като източник на заявката.
- **Софтуер на Home Assistant**: основата на системата (Home Assistant Core, Supervisor и техните контейнери) се обновява от регистрите на Home Assistant. Тези услуги виждат IP адреса ви.
- **Време и мрежа**: системата ползва стандартни услуги за точно време и връзка с интернет.

## 4. Доклади и анализи
- Автоматичните доклади на Home Assistant (анализи, диагностика, статистика) са **изключени и системата ги държи изключени**.
- Към днешна дата STEVORA няма работещ сървър за доклади и системата не се свързва с такъв. Докладите към STEVORA Cloud започват едва след пускането ѝ и приемането на тази политика (раздел 5); те никога не съдържат имена, адреси, идентификатори на устройства или акаунти.
- Приложението за Android съдържа библиотеката Sentry за доклади за сривове. В нашите версии **не е зададен адрес за изпращане**, затова нищо не се изпраща.

## 5. STEVORA Cloud (планирана услуга; още не работи)
Този раздел описва какво ще важи, когато STEVORA Cloud бъде пусната. Системата няма да изпраща нищо към нея, докато услугата не заработи и вие не приемете тази версия на политиката. Облакът е изцяло допълнение: локалното управление на дома работи и без него.
- **Анонимен идентификатор и здравни доклади.** Системата получава случаен идентификатор на инсталацията (не е свързан с вас) и подписва с него докладите си. Докладът съдържа само: версия на системата и на Core, състояние на хардуера и услугите (процесор, памет, диск, температура), код на установен проблем и час на последния доклад. Не се пазят IP адреси, имена, адреси, контакти, свободен текст, устройства, стаи, записи или местоположение; непознати полета се отхвърлят. Тези анонимни доклади са част от услугата и не се включват отделно; не съдържат лични данни. Сървърът връща известия и препоръки към дома.
- **По желание: профил на дома.** Ако свържете дома с профил (например за план Care или за помощ от техник), се пазят данните, които сами подадете: собственик, контакт, местоположение. Можете да развържете или изтриете профила по всяко време от системата.
- **Планове и плащане.** Basic (безплатен: известия за състоянието), Care (помощ от техник) и AI (команди с глас или текст). Плащането е на страница на Stripe; картата, името, имейлът и адресът за фактура се въвеждат само там и не стигат до нас. При нас остават само идентификатор на клиента и абонамента в Stripe, планът и до кога е платен. Фактурите остават в Stripe за срока по счетоводното законодателство. При изтриване на дома абонаментът се прекратява автоматично.
- **Пробен период.** AI има тридневен безплатен пробен период по ваше искане, без карта, веднъж на дом; свършва автоматично, освен ако изберете платен план.
- **AI.** Към облака отива само команда, която локалният асистент не е разбрал: текстът ѝ, езикът и, ако системата го подаде, кратък списък (до 150) с устройствата, които сте разрешили за асистента: временен номер, име, стая, вид и състояние. Без акаунти, имена на хора, адреси, глас или история. Обработката е от модели Claude (Anthropic) през Amazon Bedrock с обработка в ЕС (AWS, Франкфурт). Текстът, отговорът и списъкът не се записват; пази се само броят команди за деня (за лимита). Отговорът може да предложи действия само за разрешените устройства, а домът ги проверява и изпълнява сам с правата на потребителя; без отключване и аларми.
- **Отдалечен достъп.** Никой (включително създателят на STEVORA) няма отдалечен достъп до дома ви без вашето съгласие. Достъпът е само за конкретен проблем и за ограничено време: първо само за четене (до 30 минути), а за управление (до 15 минути) е нужно одобрение и от втори оператор. Всяко искане и действие се записва в одитен журнал.
- **Роли.** Поддръжката и техниците виждат само каквото е нужно за помощта, а техникът - само дома, на който е назначен. Собственикът на услугата има пълни права за администриране, но подчинен на същите правила за съгласие и одит.
- **Срокове на съхранение.** Здравни доклади: 30 дни (пази се най-новият за всеки дом, за да се вижда състоянието му). Анонимна инсталация, която не се е обаждала 365 дни, се изтрива. Одитен журнал на операторите: 365 дни. Свързан дом се пази, докато не го развържете или изтриете.
- **Доставчици.** Amazon Web Services (хостинг и база данни, ЕС), Amazon Bedrock/Anthropic (AI, ЕС) и Stripe (плащания). Ако смените доставчик или регион извън ЕС, тази политика се допълва преди промяната.

## 6. Услуги, които добавяте вие
Интеграции, гласови услуги, асистенти с изкуствен интелект и известия (Google Firebase за Android, Apple за iOS) изпращат данни към своите доставчици по техните правила. Те са по ваш избор и ние не получаваме тези данни.

## 7. Местоположение и хора
Споделянето на местоположение от телефони, присъствието и разпознаването на хора са по избор. Данните остават във вашата система.

## 8. Деца и сигурност
STEVORA не е насочен към деца като самостоятелни потребители. Ползвайте силни пароли и двуфакторен вход, не отваряйте системата към интернет през обикновен HTTP и пазете резервни копия.

## 9. Вашите права
Данните са ваши и са при вас: можете да ги видите, променяте и изтриете от системата. За всяка обработка от наша страна (например писмо до нас) имате права по GDPR: достъп, поправка, изтриване, възражение и жалба до Комисията за защита на личните данни. Пишете на адреса по-горе.

## 10. Промени
Ако политиката се промени, новата версия е в хранилището със STEVORA, а при съществена промяна системата ще ви попита за приемане отново.

---

# STEVORA - privacy policy

Version of 17 December 2026. It covers STEVORA OS (from version 2.0.7), STEVORA for Android and STEVORA for iOS.

**Who is responsible:** Stefan Bojidarov Georgiev, stephan.georgiev13@gmail.com. Write to this address with questions and requests.

## 1. In short
STEVORA runs on your own hardware, in your home. **Today** the STEVORA Cloud service is not running: we hold no accounts and **do not receive** your data (names, devices, rooms, photos, location, recordings, passwords), and the system sends no usage, health or error reports, neither to us nor to Home Assistant. We plan to launch STEVORA Cloud (expected from March 2027); what it will process is described in section 5. Before anything is sent to it, the system will show you this policy and ask you to accept it again.

## 2. What is stored and where
Everything about your home (users, settings, rooms, devices, history, backups, the record that you accepted the terms) is stored **only on your device** and in the apps on your phones. It is deleted when you erase the system or its data. Cloud data (section 5), once it runs, is deleted from your system by deleting the profile or the home. Keep your own backup outside the device.

## 3. What the system connects to by itself
- **GitHub** (`stefan1318/stevora-os-updates`): checking for and downloading system updates. GitHub sees the IP address of the connection and the version requested. We send no home identifiers.
- **iOS sign-in page** (`stefan1318/stevora-auth` on GitHub): the iOS app loads it at sign-in. GitHub sees your IP address.
- **OpenStreetMap** (`tile.openstreetmap.org`): map tiles, only when you open a map. They see your IP address and the address of your STEVORA as the request origin.
- **Home Assistant software**: the base of the system (Home Assistant Core, Supervisor and their containers) is updated from Home Assistant's registries. Those services see your IP address.
- **Time and network**: the system uses standard services for accurate time and internet connectivity.

## 4. Reports and analytics
- Home Assistant's automatic reports (analytics, diagnostics, statistics) are **off, and the system keeps them off**.
- As of today STEVORA has no working reporting server and the system connects to none. Reports to STEVORA Cloud begin only after it launches and you accept this policy (section 5); they never hold names, addresses, device identifiers or accounts.
- The Android app contains the Sentry crash-report library. In our builds **no destination address is set**, so nothing is sent.

## 5. STEVORA Cloud (planned service; not running yet)
This section describes what will apply once STEVORA Cloud launches. The system will send nothing to it until the service is running and you have accepted this version of the policy. The cloud is purely an add-on: local control of your home works without it.
- **Anonymous identifier and health reports.** The system gets a random installation identifier (not linked to you) and signs its reports with it. A report holds only: system and Core version, hardware and service state (CPU, memory, disk, temperature), a code for a detected problem, and the time of the last report. We store no IP addresses, names, addresses, contacts, free text, devices, rooms, recordings or location; unknown fields are rejected. These anonymous reports are part of the service and are not switched on separately; they hold no personal data. The server returns notices and recommendations to the home.
- **Optional: home profile.** If you link the home to a profile (for example for the Care plan or technician help), we store what you provide yourself: owner, contact, location. You can unlink or delete the profile at any time from the system.
- **Plans and payment.** Basic (free: status notices), Care (technician help) and AI (voice or text commands). Payment is on a Stripe page; the card, name, email and invoice address are entered only there and never reach us. We keep only the Stripe customer and subscription identifiers, the plan and the paid-until date. Invoices stay in Stripe for the period required by accounting law. Deleting the home ends the subscription automatically.
- **Trial.** AI has a three-day free trial on request, without a card, once per home; it ends automatically unless you choose a paid plan.
- **AI.** Only a command the local assistant did not understand goes to the cloud: its text, the language and, if the system supplies it, a short list (up to 150) of the devices you allowed for the assistant: a temporary number, name, room, kind and state. No accounts, names of people, addresses, voice or history. Processing is by Claude models (Anthropic) through Amazon Bedrock, in the EU (AWS, Frankfurt). The text, the reply and the list are not stored; only the number of commands per day is kept (for the limit). A reply may suggest actions only for the allowed devices; the home checks and runs them itself with the user's rights; no unlocking and no alarms.
- **Remote access.** Nobody (including the creator of STEVORA) has remote access to your home without your consent. Access is for a specific problem and for a limited time: read-only first (up to 30 minutes); control (up to 15 minutes) also needs approval by a second operator. Every request and action is written to an audit log.
- **Roles.** Support and technicians see only what the help needs, and a technician only the home they are assigned to. The service owner has full administrative rights but is bound by the same consent and audit rules.
- **Retention.** Health reports: 30 days (the newest one per home is kept so its state is visible). An anonymous installation that has not reported for 365 days is deleted. Operator audit log: 365 days. A linked home is kept until you unlink or delete it.
- **Providers.** Amazon Web Services (hosting and database, EU), Amazon Bedrock/Anthropic (AI, EU) and Stripe (payments). If we change provider or move processing outside the EU, this policy is updated before the change.

## 6. Services you add
Integrations, voice services, AI assistants and notifications (Google Firebase on Android, Apple on iOS) send data to their providers under their rules. They are your choice and we do not receive that data.

## 7. Location and people
Location sharing from phones, presence and person recognition are optional. The data stays in your system.

## 8. Children and security
STEVORA is not aimed at children as independent users. Use strong passwords and two-factor sign-in, do not expose the system to the internet over plain HTTP, and keep backups.

## 9. Your rights
The data is yours and with you: you can view, change and delete it in the system. For anything we process ourselves (a message to us and, once it launches, STEVORA Cloud) you have GDPR rights: access, rectification, erasure, portability, objection and a complaint to the data protection authority. Write to the address above.

## 10. Changes
If the policy changes, the new version is in the STEVORA repository, and for a material change the system asks you to accept again.
