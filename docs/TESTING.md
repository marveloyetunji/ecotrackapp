# Testing

Manual testing against the plan below, on an Android phone in Chrome and as an installed app. Build check: `npm run build` must finish without errors. There is no automated suite yet.

Fill in the **Result** column as you test: Pass, Fail, or the bug you found.

## Authentication

| ID | Check | Expected | Result |
|---|---|---|---|
| AUTH-01 | Sign up with valid details | Account created, then the login screen with the email filled in | |
| AUTH-02 | Sign up with an invalid email | "Please enter a valid email address" | |
| AUTH-03 | Passwords that differ | "Passwords do not match" | |
| AUTH-04 | Sign up with an existing email | "An account with this email already exists" | |
| AUTH-05 | Log in with a wrong password | "Wrong email or password" | |
| AUTH-06 | Forgot password | A reset link is sent, then a new password can be set | |
| AUTH-07 | Reload after logging in | The session persists | |

## Resident

| ID | Check | Expected | Result |
|---|---|---|---|
| RES-01 | Report with photo, GPS and details | Success screen, then the report appears under Reports | |
| RES-02 | Report hazardous waste | Marked urgent for admin and collector | |
| RES-03 | Report twice from the same spot | Duplicate warning appears | |
| RES-04 | Report where only the town is found | A landmark is required before continuing | |
| RES-05 | Cancel a received report | Reason required, report moves to Closed | |
| RES-06 | Try to cancel after assignment | The button is gone and the database refuses | |
| RES-07 | Rate a completed report | Stars accepted once, second rating refused | |
| RES-10 | Add a comment to a rating | The comment shows to the resident, in the admin report sheet and in the admin notification | |
| RES-08 | Open Nearby | Pins shown with no photos, names or addresses | |
| RES-09 | Change a preferred date | Saved, and shown to admin and collector | |
| RES-11 | Submit a report, then check the database | `gps_accuracy` holds the reading in metres, and `pin_moved` is true only if the pin was moved | |

## Admin

| ID | Check | Expected | Result |
|---|---|---|---|
| ADM-01 | Approve a report | Status changes, resident notified | |
| ADM-02 | Reject without a reason | Refused | |
| ADM-03 | Assign a collector | Status Assigned, collector notified | |
| ADM-04 | Reassign an in-progress job | New collector sees Accept and Decline, old collector notified | |
| ADM-05 | Call and Navigate from the report sheet | Dialler and directions open | |
| ADM-06 | Search and filter reports | The list narrows correctly | |
| ADM-07 | Zoom the map out | Pins merge into numbered clusters | |
| ADM-08 | Export CSV | A file downloads with every report | |
| ADM-09 | Change a user's role | The user sees the new screens after logging in again | |
| ADM-10 | Compare dashboard numbers with the database | They match | |

## Collector

| ID | Check | Expected | Result |
|---|---|---|---|
| COL-01 | Open Jobs | Only assigned jobs appear, urgent first, then nearest | |
| COL-02 | Accept a job | Start collection appears | |
| COL-03 | Decline without a reason | Refused. With a reason the job returns to the admin | |
| COL-04 | Start a job that was not accepted | Refused by the database | |
| COL-05 | Complete without a photo | Refused | |
| COL-06 | Complete more than 100 m away | Refused with the distance shown | |
| COL-07 | Switch location off | A banner explains how to turn it on | |

## Security

| ID | Check | Expected | Result |
|---|---|---|---|
| SEC-01 | As a resident, query all reports | Only own rows returned | |
| SEC-02 | As a resident, set a report's status | Refused | |
| SEC-03 | As a collector, edit another collector's job | Refused | |
| SEC-04 | Signed out, call `community_stats` | Permission denied | |
| SEC-05 | As a resident, insert a notification | Refused | |
| SEC-06 | As a resident, change your own role | Refused | |

## Notifications and installation

| ID | Check | Expected | Result |
|---|---|---|---|
| NOT-01 | Move a report through every status | Each step notifies the right people | |
| UX-01 | Install from Chrome | Opens full screen with the EcoTrack icon | |
| UX-02 | Use a 360 px wide phone | Nothing overlaps or is cut off | |
| UX-03 | Turn on reduced motion | Animations are replaced by simple states | |
| UX-04 | Turn off the network, then open Reports or Jobs as admin or collector | An error with Try again appears | |

## Devices tested

| Device | Android version | Browser | Date |
|---|---|---|---|
|Samsung Galaxy A05 | Android Version 15| Chrome and Samsung Browser | 30th of November 2026|
