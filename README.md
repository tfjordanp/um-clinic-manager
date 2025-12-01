🏥 UM Internship Clinic Management System (CMS)

A modern, full-stack clinic management and patient queue system written
using Express/Node.JS for server and NextJS/React/Tailwind/Shadcn for UI.

🌟 Features

Secure Authentication: Staff (Doctor/Receptionist) and Patient logins secured using JWTs stored in HTTP-Only cookies, mitigating XSS attacks.

Role-Based Access Control (RBAC): Restricts access to sensitive data (like the full patient queue) based on the user's assigned role.

Real-Time Queue: Displays a dynamically updated patient token queue for staff, showing current status (calling, waiting, completed).

Robust Backend: Built with a scalable Express.js REST API layer and Mongoose for structured MongoDB interaction.

Dynamic Seeding: Includes a dedicated utility using Faker.js to clear the database and populate it with realistic mock data for development.


<h1>DEMO VIDEO</h1>
<a href="https://github.com/tfjordanp/um-clinic-manager/blob/main/assets/UM-Internship-ClinicManagementSystem.mp4?raw=true">DEMO VIDEO LINK</a><br>
<video src="https://github.com/tfjordanp/um-clinic-manager/blob/main/assets/UM-Internship-ClinicManagementSystem.mp4?raw=true" width="640" height="640"></video><br>

<h1>DEMO PICS</h1>
<img src="https://github.com/tfjordanp/um-clinic-manager/blob/main/assets/Capture.PNG?raw=true" width="400"/>
<img src="https://github.com/tfjordanp/um-clinic-manager/blob/main/assets/Capture2.PNG?raw=true" width="400"/>
