 PhotoShare – CMS Web Application

 Project Overview

PhotoShare is a web-based image-sharing application developed for IT7744 Assessment 3 at Whitecliffe. The application allows users to register, log in, manage their profiles, publish images, apply image filters and explore images uploaded by other users.

 Technologies Used

 Laravel 12
 PHP 8.2
 MySQL
 Alpine.js
 JavaScript and XMLHttpRequest (XHR)
 HTML and Blade templates
 CSS and SASS
 XAMPP
 Composer
 Git and GitHub

 Application Features

 User registration and authentication
 Profile editing and avatar uploads
 Asynchronous image publishing, editing and deletion
 Image previews and filters
 Personal image gallery
 Community image gallery
 Latest images on the homepage
 Administrator dashboard
 Administrator user and image management
 Client-side and server-side validation
 CSRF protection and authorization
 Duplicate image title prevention

 Installation Instructions

1. Clone or download the GitHub repository.
2. Start Apache and MySQL using XAMPP.
3. Open the project directory in a terminal.
4. Run `composer install`.
5. Copy `.env.example` to `.env`.
6. Run `php artisan key:generate`.
7. Create a MySQL database named `photoshare`.

Configure the database settings in the `.env` file:

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=photoshare
DB_USERNAME=root
DB_PASSWORD=


Adjust the database credentials if required by your local environment.

8. Import the supplied database.sql file using phpMyAdmin. Alternatively, for a fresh database, run `php artisan migrate --seed`.
9. Run `php artisan storage:link`.
10. Run `php artisan optimize:clear`.
11. Run `php artisan serve`.

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your web browser.

The assessment database export and associated demonstration images are supplied separately in the private assessment submission.

## Administrator Access

The administrator dashboard is available at:

[http://127.0.0.1:8000/admin](http://127.0.0.1:8000/admin)

Administrator access is restricted using role-based middleware. Assessment login credentials are provided separately in the private submission.

 JavaScript Unit Testing

The JavaScript unit tests use the Node.js built-in test runner. Node.js is required to execute the tests but is not required to run the website.

Run:

```
node --test tests/js/*.test.cjs
```

Latest test results:

 Total tests: 23
 Passed: 23
 Failed: 0
 Skipped: 0

The tests cover authentication state, API requests, gallery functionality, image publishing, image editing, deletion and error handling.

These unit tests use mocked browser dependencies. Full automated browser acceptance testing has not been completed.

 Security

PhotoShare implements password hashing, CSRF protection, role-based authorization, image ownership verification, file validation and duplicate record prevention.

## Version Control

Git and GitHub are used to manage the application source code. Application components were uploaded through incremental commits.

Repository: [https://github.com/sabin401/photoshare](https://github.com/sabin401/photoshare)

## Project Purpose

This application was developed for educational and assessment purposes.
