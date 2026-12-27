# DreamPath: Student Testing Protocol (Nebula Tier, Ages 13–17)

## 1. Purpose

A repeatable, privacy-preserving way to test DreamPath with Malaysian Form 1–5 students. It checks:

1. **Comprehension:** career pathways, SPM subjects and estimated salaries.
2. **Usability:** onboarding, lessons, quizzes, simulations, Ask Dreamy, notifications and resume.
3. **Language:** whether the English and Bahasa Malaysia text reads naturally.
4. **Safety and ethics:** Malaysia's PDPA 2010 and university rules for research with minors.

## 2. Before you recruit anyone

- [ ] University ethics approval obtained.
- [ ] `docs/DEPLOYMENT.md` completed and its checks passed on the live address.
- [ ] Career content, practice content and Bahasa Malaysia text reviewed by the owner and a fluent
      speaker (SPEC section 8). Unreviewed content should not be shown to students.
- [ ] `npm run seed` run, so every dummy account starts fresh.

## 3. Checklist for each participant

| Check   | Item                    | Requirement                                                                      | Done |
| ------- | ----------------------- | -------------------------------------------------------------------------------- | ---- |
| **E-1** | Parental consent        | A parent or guardian signed the consent form before the session.                 | [ ]  |
| **E-2** | Student assent          | The student knows participation is voluntary and they may stop at any time.      | [ ]  |
| **E-3** | No real personal data   | No real names, MyKad or phone numbers, school names or photos are recorded.      | [ ]  |
| **E-4** | Dummy accounts only     | The student uses a seeded account or Demo Student, never a personal email.       | [ ]  |
| **E-5** | Resume Builder          | The student is told to use the sample details or made-up ones, and not to print. | [ ]  |
| **E-6** | Leaderboard             | Opt-in stays off unless the student chooses to try it with a dummy account.      | [ ]  |
| **E-7** | Reset after the session | Signed out, and `npm run seed` run again.                                        | [ ]  |

## 4. Test accounts

The password is the one set as `NEXT_PUBLIC_DEMO_PASSWORD` before seeding. Keep it with the
facilitator, not in this repository.

| Participant | Profile                           | Email                            |
| ----------- | --------------------------------- | -------------------------------- |
| Student A   | Form 1, healthcare and science    | `tester.form1@dreampath.example` |
| Student B   | Form 2, software and technology   | `tester.form2@dreampath.example` |
| Student C   | Form 3, choosing a Form 4 stream  | `tester.form3@dreampath.example` |
| Quick demo  | Any (the **Demo Student** button) | None: starts at 0 XP each time   |

For Form 4 or Form 5 participants, use a test account and let the student change the Form level in step 2.

For the account creation task use a made-up address such as `session1@dreampath.example`, and delete
that account in Task 7. `npm run seed` does not remove it.

## 5. Tasks (about 30 minutes)

Ask the student to think aloud. Do not explain a screen unless they are stuck.

### Task 1: Start and find a career match

- **English:** _"Choose your language. Sign in with your test account. Check your Form level and favourite subjects, take the 8-question quiz, and tell me why you picked your career."_
- **Bahasa Malaysia:** _"Pilih bahasa anda. Log masuk dengan akaun ujian. Semak Tingkatan dan subjek kegemaran anda, jawab kuiz 8 soalan, dan beritahu saya sebab anda memilih kerjaya itu."_
- **Success:** finds the language buttons; finishes all 8 questions; can explain the top match and reaches the home screen.

### Task 2: Study lesson

- **English:** _"Open Practice and read a lesson. Try Read Aloud, then mark it complete."_
- **Bahasa Malaysia:** _"Buka Latihan dan baca satu pelajaran. Cuba Baca Kuat, kemudian tandakan selesai."_
- **Success:** understands the key terms; gets +30 XP.
- **Note:** Bahasa Malaysia read-aloud depends on the device having a Malay voice. Check this on the test device first.

### Task 3: Quiz

- **English:** _"Take a 5-question quiz and tell me what the explanations say."_
- **Bahasa Malaysia:** _"Jawab kuiz 5 soalan dan beritahu saya maksud penerangannya."_
- **Success:** understands the questions and explanations; can say what the stars mean.

### Task 4: Workplace simulation and daily quest

- **English:** _"Play a workplace scenario to the end, then claim your daily quest on Home."_
- **Bahasa Malaysia:** _"Mainkan satu senario tempat kerja hingga tamat, kemudian tuntut misi harian di Laman Utama."_
- **Success:** understands why a choice was good or poor; claims +80 XP.

### Task 4b: Night Shift game (3–5 students, Forms 1–5)

Set the career to Healthcare & Nursing first. Do not explain the rules; let the game do it.

- **English:** _"Open Practice, start Night Shift, and play until it ends."_
- **Bahasa Malaysia:** _"Buka Latihan, mulakan Syif Malam, dan main hingga tamat."_
- **Success:** checks patients before choosing beds without being told; finishes round 1 within two tries; can say why one patient was more urgent than another.
- **Write down:** how many tries each round took, the stars, whether they used relaxed mode, and any time they say it is too easy, too hard, confusing or childish.
- **Ask after:** _"Would you play it again?"_ / _"Adakah anda mahu main lagi?"_

### Task 5: Ask Dreamy

- **English:** _"Ask Dreamy what your career pays at the start, and how to get there after SPM."_
- **Bahasa Malaysia:** _"Tanya Dreamy gaji permulaan kerjaya anda dan cara untuk ke sana selepas SPM."_
- **Success:** reads the salary card as an estimate; finds the university route.

### Task 6: Notifications and resume

- **English:** _"Open your notifications and follow one. Then find Resume Builder from your Profile and change the sample resume. Do not type real details."_
- **Bahasa Malaysia:** _"Buka pemberitahuan dan ikut satu daripadanya. Kemudian cari Pembina Resume di Profil dan ubah resume contoh. Jangan taip maklumat sebenar."_
- **Success:** reaches the suggested activity; edits the resume and sees the preview change.

### Task 7: Settings and privacy

- **English:** _"Switch the language. Create a new account with the made-up email I give you, then delete it."_
- **Bahasa Malaysia:** _"Tukar bahasa. Cipta akaun baharu dengan e-mel rekaan yang saya beri, kemudian padamkannya."_
- **Success:** understands the consent box; deletes the account with the password and returns to the start screen.
- **Facilitator:** sign out before the student creates the new account.

## 6. Scoring

For each task: **2** completed alone, **1** completed with one or two hints, **0** not completed.

Also note:

1. Words the student did not understand (for example _Matrikulasi_, _phishing_, _BIM_).
2. Anything the student found boring, confusing or surprising.
3. Whether lessons and quizzes felt too long or too short.

Record results in `docs/USER-TESTING-REPORT.md` as Student A, B, C. No names or photos.
