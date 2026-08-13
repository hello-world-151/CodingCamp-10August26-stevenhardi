# Requirements Document

## Introduction

The To-Do Life Dashboard is a browser-based, single-page web application that serves as a personal productivity homepage. It displays the current time and date with a contextual greeting, a Pomodoro-style focus timer, a task management list, and a quick-access links panel. All data is persisted client-side using the Browser Local Storage API. The application is built with HTML, CSS, and Vanilla JavaScript only — no frameworks, no backend. It supports a light/dark mode toggle, a customizable user name in the greeting, adjustable Pomodoro duration, duplicate task prevention, and task sorting.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Task**: A user-defined to-do item with a title and a completion status.
- **Task_List**: The UI component that displays and manages Tasks.
- **Focus_Timer**: The countdown timer component implementing the Pomodoro technique.
- **Pomodoro_Duration**: The countdown duration for the Focus_Timer, defaulting to 25 minutes and adjustable in 5-minute increments.
- **Quick_Links**: The panel that stores and displays up to 5 user-defined URL shortcuts.
- **Greeting_Widget**: The UI component that displays the current time, date, and a personalized greeting message.
- **Theme**: The visual color scheme of the Dashboard — either "light" or "dark".
- **Local_Storage**: The Browser Local Storage API used for all client-side data persistence.
- **User_Name**: A custom name string entered by the user, displayed in the greeting.

---

## Requirements

### Requirement 1: Display Current Time and Date

**User Story:** As a user, I want to see the current time and date on the Dashboard, so that I can stay oriented throughout my day without checking another app.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time in HH:MM format, updated every 60 seconds, where HH is a zero-padded 24-hour hour (00–23) and MM is a zero-padded minute (00–59).
2. THE Greeting_Widget SHALL display the current date in the format "Weekday, Month DD, YYYY" (e.g., "Monday, August 26, 2025"), where Weekday is the full day name, Month is the full month name, DD is the zero-padded day of the month, and YYYY is the four-digit year.
3. WHEN the Dashboard loads, THE Greeting_Widget SHALL display the current local system time and date within 1 second of the Dashboard becoming visible, without requiring user interaction. IF the system cannot display the time within this deadline due to slow performance, THE Greeting_Widget SHALL fail silently and continue attempting to display the time whenever the system catches up.
4. IF the local system time cannot be retrieved, THEN THE Greeting_Widget SHALL display an error message indicating that the time and date are unavailable.

---

### Requirement 2: Contextual Greeting Message

**User Story:** As a user, I want to see a greeting that changes based on the time of day, so that the Dashboard feels personal and relevant.

#### Acceptance Criteria

1. WHEN the current local time is between 00:00 and 11:59, THE Greeting_Widget SHALL display the greeting "Good Morning".
2. WHEN the current local time is between 12:00 and 17:59, THE Greeting_Widget SHALL display the greeting "Good Afternoon".
3. WHEN the current local time is between 18:00 and 23:59, THE Greeting_Widget SHALL display the greeting "Good Evening".
4. WHERE a User_Name has been saved, THE Greeting_Widget SHALL append the User_Name to the greeting message using the format "[Greeting], [User_Name]" (e.g., "Good Morning, Alex").
5. IF the User_Name exceeds 50 characters, THEN THE Greeting_Widget SHALL display the greeting without a name suffix.
6. WHEN the local time crosses a period boundary (e.g., 11:59 to 12:00), THE Greeting_Widget SHALL update the displayed greeting to reflect the new period without requiring a page reload.
7. IF the system's time detection fails or returns an invalid hour value, THEN THE Greeting_Widget SHALL display a default greeting (e.g., "Hello") when time detection fails.

---

### Requirement 3: Custom User Name in Greeting

**User Story:** As a user, I want to enter my name so that the greeting feels personalized to me.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL provide an input field for the user to enter a User_Name, with a maximum length of 50 characters.
2. WHEN the user submits a non-empty User_Name of 50 characters or fewer, THE Dashboard SHALL save the User_Name to Local_Storage and immediately update the displayed greeting.
3. WHEN the Dashboard loads and a User_Name is found in Local_Storage, THE Greeting_Widget SHALL retrieve and display the previously saved User_Name in the greeting.
4. IF no User_Name is found in Local_Storage when the Dashboard loads, THEN THE Greeting_Widget SHALL display the greeting without a name suffix.
5. IF the user submits an empty User_Name, THEN THE Dashboard SHALL retain the previously saved User_Name in Local_Storage and continue displaying the greeting with the existing name without requiring a refresh.
6. WHEN a new User_Name is saved, THE Greeting_Widget SHALL immediately update the displayed greeting to include the new User_Name without requiring a page reload.
7. IF the user submits a User_Name exceeding 50 characters, THEN THE Dashboard SHALL not save the value and SHALL display an inline validation message indicating the name is too long.

---

### Requirement 4: Focus Timer (Pomodoro)

**User Story:** As a user, I want a focus timer I can start and stop, so that I can work in structured time blocks and stay productive.

#### Acceptance Criteria

1. THE Focus_Timer SHALL display the remaining time in MM:SS format, where MM is 00–99 and SS is 00–59.
2. WHEN the Dashboard loads, THE Focus_Timer SHALL initialize to the saved Pomodoro_Duration, defaulting to 25:00 if no duration has been saved.
3. WHEN the user activates the Start control, THE Focus_Timer SHALL begin counting down from the current displayed time at one-second intervals.
4. WHEN the user activates the Stop control, THE Focus_Timer SHALL pause the countdown and retain the remaining time.
5. WHEN the user activates the Reset control, THE Focus_Timer SHALL stop any active countdown and restore the display to the current Pomodoro_Duration.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically, play an audio signal, and display a visual notification in the Dashboard indicating the session has ended.
7. WHILE the Focus_Timer is counting down, THE Dashboard SHALL disable the Start control and enable the Stop control.
8. WHILE the Focus_Timer is paused or reset, THE Dashboard SHALL enable the Start control and disable the Stop control.
9. IF the user saves a Pomodoro_Duration outside the range of 01:00 to 99:00, THEN THE Focus_Timer SHALL reject the value and retain the previously saved Pomodoro_Duration.

---

### Requirement 5: Adjustable Pomodoro Duration

**User Story:** As a user, I want to adjust the focus timer duration, so that I can customize work sessions to fit my preferred rhythm.

#### Acceptance Criteria

1. THE Focus_Timer SHALL provide an increment control that increases the Pomodoro_Duration by 5 minutes per activation.
2. THE Focus_Timer SHALL provide a decrement control that decreases the Pomodoro_Duration by 5 minutes per activation.
3. IF the decrement control is activated and the current Pomodoro_Duration is 5 minutes, THEN THE Focus_Timer SHALL retain 5 minutes as the minimum Pomodoro_Duration without further decrease.
4. IF the increment control is activated and the current Pomodoro_Duration is 60 minutes, THEN THE Focus_Timer SHALL retain 60 minutes as the maximum Pomodoro_Duration without further increase.
5. WHEN the Pomodoro_Duration is changed, THE Dashboard SHALL save the new Pomodoro_Duration to Local_Storage.
6. IF saving the Pomodoro_Duration to Local_Storage fails, THEN THE Dashboard SHALL display an error message indicating the duration could not be saved and retain the new Pomodoro_Duration for the current session.
7. WHEN the Pomodoro_Duration is changed, THE Focus_Timer SHALL reset the countdown display to the new Pomodoro_Duration in MM:SS format with seconds set to 00.
8. WHILE the Focus_Timer is counting down, THE Dashboard SHALL allow users to adjust the Pomodoro_Duration by activating increment or decrement controls, enabling mid-session adaptation to their current needs. Adjustments SHALL take effect on the next session (next Start activation or Reset).

---

### Requirement 6: Add Tasks to the To-Do List

**User Story:** As a user, I want to add tasks to my to-do list, so that I can track what I need to accomplish.

#### Acceptance Criteria

1. THE Task_List SHALL provide a text input field (maximum 255 characters) and a submit control for adding new Tasks.
2. WHEN the user submits a non-empty, non-whitespace-only task title, THE Task_List SHALL add the Task to the list, save all Tasks to Local_Storage, and clear any previously displayed validation message.
3. IF the user submits an empty or whitespace-only task title, THEN THE Task_List SHALL not add a Task and SHALL display an inline validation message indicating the title is required.
4. IF the user submits a task title that is identical (case-insensitive, after trimming whitespace) to an existing incomplete Task, THEN THE Task_List SHALL not add the duplicate Task and SHALL display an inline message indicating the task already exists.
5. WHEN the Dashboard loads, THE Task_List SHALL always retrieve and display all Tasks from Local_Storage, replacing any in-memory tasks from the current session.
6. WHEN a Task is added, THE Task_List SHALL clear the text input field.
7. IF Local_Storage is unavailable when saving or loading Tasks, THEN THE Task_List SHALL display an error message indicating that tasks cannot be persisted and continue to operate with in-session data only.

---

### Requirement 7: Edit Tasks

**User Story:** As a user, I want to edit an existing task's title, so that I can correct or update it without deleting and re-adding it.

#### Acceptance Criteria

1. THE Task_List SHALL provide an edit control for each Task.
2. WHEN the user activates a Task's edit control, THE Task_List SHALL replace the Task's displayed title with an editable text input (maximum 255 characters) pre-filled with the current title, and cancel any other active edit in progress.
3. WHILE a Task is in edit mode, THE Task_List SHALL ensure no other Task is simultaneously in edit mode. IF a user triggers edit mode on a second task while another is already being edited, THE Task_List SHALL automatically cancel the first edit and proceed with the second.
4. WHEN the user confirms the edit with a non-empty, non-whitespace-only title, THE Task_List SHALL update the Task's title in the list and save the updated Tasks to Local_Storage.
5. IF the user confirms the edit with an empty or whitespace-only title, THEN THE Task_List SHALL not save the change and SHALL display an inline validation message indicating the title is required.
6. IF the edited title (trimmed, case-insensitive) is identical to another existing incomplete Task other than the one being edited, THEN THE Task_List SHALL not save the change and SHALL display an inline message indicating the task already exists.
7. WHEN the user cancels the edit, THE Task_List SHALL discard changes and restore the original title display.

---

### Requirement 8: Mark Tasks as Done

**User Story:** As a user, I want to mark tasks as done, so that I can track my progress and feel a sense of accomplishment.

#### Acceptance Criteria

1. THE Task_List SHALL provide a completion toggle for each Task that visually reflects the current completion state (checked when complete, unchecked when incomplete).
2. WHEN the user activates the completion toggle on an incomplete Task, THE Task_List SHALL update the Task's completion status to complete and save all Tasks to Local_Storage within 300 milliseconds.
3. WHEN the user activates the completion toggle on a completed Task, THE Task_List SHALL restore the Task to an incomplete status and save all Tasks to Local_Storage within 300 milliseconds.
4. WHILE a Task has a completed status, THE Task_List SHALL render the Task's title with CSS text-decoration: line-through.
5. IF saving the updated Tasks to Local_Storage fails, THEN THE Task_List SHALL revert the Task's displayed completion status to its previous state and always display an error message indicating the save failed.

---

### Requirement 9: Delete Tasks

**User Story:** As a user, I want to delete tasks I no longer need, so that my list stays clean and relevant.

#### Acceptance Criteria

1. THE Task_List SHALL provide a delete control for each Task.
2. WHEN the user activates a Task's delete control, THE Task_List SHALL display a confirmation prompt before proceeding with deletion.
3. WHEN the user confirms the deletion, THE Task_List SHALL remove the Task from the list and save the updated Tasks to Local_Storage. IF the user does not confirm, THE Task_List SHALL not remove the task.
4. IF saving the updated Tasks to Local_Storage fails, THEN THE Task_List SHALL retain the Task in the displayed list and show an error message indicating the save failure.

---

### Requirement 10: Sort Tasks

**User Story:** As a user, I want to sort my task list, so that I can view tasks in a meaningful order.

#### Acceptance Criteria

1. THE Task_List SHALL provide a sort control that cycles through sort orders in the following fixed sequence: default (insertion order) → alphabetical ascending (A–Z by task title) → completed-last (incomplete tasks first, completed tasks last, preserving relative insertion order within each group) → back to default.
2. WHEN the user activates the sort control, THE Task_List SHALL re-render the task list according to the newly active sort order in the cycle.
3. WHEN the user activates the sort control, THE Task_List SHALL save the newly active sort order to Local_Storage.
4. WHEN the Dashboard loads and a valid sort order is found in Local_Storage, THE Task_List SHALL apply that saved sort order.
5. IF no saved sort order is found in Local_Storage when the Dashboard loads, THEN THE Task_List SHALL apply the default (insertion order) sort order.

---

### Requirement 11: Quick Links Panel

**User Story:** As a user, I want to save and access my favorite websites from the Dashboard, so that I can navigate to them quickly without typing URLs.

#### Acceptance Criteria

1. THE Quick_Links panel SHALL display up to 5 user-defined URL shortcuts, each consisting of a label of at most 50 characters and a URL of at most 2048 characters.
2. THE Quick_Links panel SHALL provide an add control that opens an input form for entering a label and a URL.
3. WHEN the user submits a label that is between 1 and 50 characters and a URL that contains a valid scheme (http or https), a non-empty host, and is itself non-empty, THE Quick_Links panel SHALL add the link, close the input form, and save all links to Local_Storage.
4. IF the user submits a label that is empty or exceeds 50 characters, or a URL that is empty, does not contain a valid scheme (http or https), or does not have a non-empty host, THEN THE Quick_Links panel SHALL not add the link and SHALL display an inline validation message adjacent to the offending field indicating the specific validation failure.
5. IF the user attempts to add a link when 5 links are already saved, THEN THE Quick_Links panel SHALL disable the add control and indicate that the maximum number of links has been reached.
6. THE Quick_Links panel SHALL provide a delete control for each saved link.
7. WHEN the user activates a link's delete control, THE Quick_Links panel SHALL remove the link and save the updated links to Local_Storage.
8. WHEN the user activates a saved link, THE Quick_Links panel SHALL open the associated URL in a new browser tab.
9. WHEN the Dashboard loads, THE Quick_Links panel SHALL retrieve and display all previously saved links from Local_Storage.
10. IF a Local_Storage read or write operation fails, THEN THE Quick_Links panel SHALL display an error message indicating that links could not be saved or loaded, and SHALL not alter any currently displayed links.

---

### Requirement 12: Light / Dark Mode Toggle

**User Story:** As a user, I want to switch between light and dark modes, so that I can use the Dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control for switching between the "light" Theme and the "dark" Theme that visually reflects the currently active Theme.
2. WHEN the user activates the Theme toggle, THE Dashboard SHALL apply the selected Theme to all visible UI components within 300 milliseconds, without requiring a page reload.
3. WHEN the Theme is changed, THE Dashboard SHALL save the selected Theme value ("light" or "dark") to a dedicated Local_Storage key.
4. WHEN the Dashboard loads, THE Dashboard SHALL retrieve the saved Theme from Local_Storage and apply it before rendering visible content, such that no flash of the non-selected Theme is observable.
5. IF no Theme has been previously saved, THEN THE Dashboard SHALL default to the "light" Theme whenever no saved theme exists on any load.
6. IF reading the Theme from Local_Storage fails on load, THEN THE Dashboard SHALL default to the "light" Theme and display a warning message indicating that the saved preference could not be retrieved.

---

### Requirement 13: Client-Side Data Persistence

**User Story:** As a user, I want my data to be remembered between sessions, so that I don't have to re-enter tasks, links, or settings every time I open the Dashboard.

#### Acceptance Criteria

1. THE Dashboard SHALL persist all Tasks, Quick_Links, User_Name, Pomodoro_Duration, sort order, and Theme using Local_Storage only.
2. THE Dashboard SHALL not transmit any user data to any external server or third-party service.
3. WHEN the user modifies any persisted data (Tasks, Quick_Links, User_Name, Pomodoro_Duration, sort order, or Theme), THE Dashboard SHALL write the updated data to Local_Storage within 1 second of the modification.
4. WHEN the Dashboard loads, THE Dashboard SHALL restore all persisted data from Local_Storage before displaying any content to the user.
5. IF Local_Storage is unavailable when the Dashboard loads, THEN THE Dashboard SHALL display a warning message indicating that data will not be saved in the current session, and SHALL remain fully functional for the duration of the session using in-memory data only.
6. IF a Local_Storage write operation fails during a session, THEN THE Dashboard SHALL display an error message indicating which data could not be saved and SHALL retain the change in the current session's in-memory state.

---

### Requirement 14: Responsive and Performant UI

**User Story:** As a user, I want the Dashboard to load quickly and respond instantly to my actions, so that it doesn't slow down my workflow.

#### Acceptance Criteria

1. THE Dashboard SHALL render all visible content within 2 seconds of all local assets (HTML, CSS, JS) being loaded, with no further network requests required to display the default view.
2. WHEN the user interacts with any control (add, edit, delete, toggle, sort, timer), THE Dashboard SHALL reflect the change in the UI within 100 milliseconds, without requiring a page reload.
3. IF the screen width is between 320px and 2560px, THEN THE Dashboard SHALL display without a horizontal scrollbar, without clipping any visible content, and without any element overflowing its container boundaries. FOR screen widths narrower than 320px or wider than 2560px, THE Dashboard SHALL apply the same responsive behavior as the nearest supported width (320px rules for narrower, 2560px rules for wider).
4. WHILE the screen width is less than 768px, THE Dashboard SHALL stack all major sections vertically so that all content remains accessible without horizontal scrolling.
5. IF the Dashboard has not rendered all visible content within 2 seconds of asset load, THEN THE Dashboard SHALL display a visible loading indicator until rendering is complete.

---

### Requirement 15: Single-File Architecture

**User Story:** As a developer, I want the codebase to follow a strict single-file-per-type structure, so that the project remains simple to navigate and maintain.

#### Acceptance Criteria

1. THE Dashboard SHALL reference exactly one CSS file located at `css/style.css`.
2. THE Dashboard SHALL reference exactly one JavaScript file located at `js/main.js`.
3. THE Dashboard SHALL be fully operable by opening `index.html` directly in a modern browser (Chrome, Firefox, Edge, Safari) without a local server.
4. IF the CSS file fails to load, THEN THE Dashboard SHALL remain operable using fully functional HTML with zero CSS, using semantic HTML elements that work with browser defaults.
5. IF the JavaScript file fails to load, THEN THE Dashboard SHALL display an error message indicating that the application could not start, rather than presenting a silently broken partial state.
6. THE Dashboard SHALL not use inline styles, inline scripts, or inline event handlers in `index.html`.
