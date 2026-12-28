<?php
/* =========================================
   Contact page + Book Now popup ka form yahan aata hai aur email ban kar jata hai.
   Hosting par PHP chalna zaroori hai.
========================================= */
const SEND_TO = 'saycheese029@gmail.com'; // <- enquiry kis email par aaye
const SERVICES = ['Weddings', 'Birthday & Events', 'Portraits', 'Product & Commercial', 'Videography', 'Production House'];

function finish(int $code, bool $ok, string $error = ''): void
{
    http_response_code($code);
    header('Cache-Control: no-store');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'error' => $error]);
    } else { // JavaScript band ho to saada page
        header('Content-Type: text/html; charset=utf-8');
        $msg = $ok ? 'Thank you! We have your details and will contact you.' : 'Sorry, your request was not sent. ' . $error;
        echo '<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>Say Cheese Photography</title><p>'
            . htmlspecialchars($msg) . '</p><p><a href="contact.html">Back to contact page</a></p>';
    }
    exit;
}

// Ek line ki value: line break hata do (email header me koi kuch jod na sake)
function field(string $key, int $max): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) return '';
    $value = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value));
    return preg_match('/^.{0,' . $max . '}/us', $value, $m) ? $m[0] : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') finish(405, false, 'Please use the form.');
if (field('website', 200) !== '') finish(200, true); // bot: chupchaap ignore

$name = field('name', 80);
$phone = field('phone', 20);
$email = field('email', 120);
$service = field('service', 60);
$date = field('date', 10);
$location = field('location', 120);
$from = field('form', 30);
$message = $_POST['message'] ?? '';
$message = is_string($message) && preg_match('/^.{0,1500}/us', trim($message), $m) ? $m[0] : '';

$digits = strlen(preg_replace('/\D/', '', $phone));
if ($name === '') finish(422, false, 'Please enter your name.');
if ($digits < 10 || $digits > 15) finish(422, false, 'Please enter a valid phone number.');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) finish(422, false, 'Please enter a valid email address.');
if (!in_array($service, SERVICES, true)) finish(422, false, 'Please choose a service.');
if ($date !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) finish(422, false, 'Please choose a valid date.');

// Spam rok: ek IP se 10 minute me 5 se zyada nahi
$log = sys_get_temp_dir() . '/saycheese-' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
$recent = array_filter(explode("\n", (string) @file_get_contents($log)), fn($t) => (int) $t > time() - 600);
if (count($recent) >= 5) finish(429, false, 'Too many requests. Please try again in a few minutes.');

$lines = array_filter([
    'Name' => $name, 'Phone' => $phone, 'Email' => $email, 'Service' => $service,
    'Shoot date' => $date === '' ? '' : implode('-', array_reverse(explode('-', $date))),
    'Location' => $location, 'Sent from' => $from,
], fn($v) => $v !== '');
$body = "New enquiry from the website\r\n\r\n";
foreach ($lines as $label => $value) $body .= "$label: $value\r\n";
if ($message !== '') $body .= "\r\nDetails:\r\n" . preg_replace('/\R/u', "\r\n", $message) . "\r\n";

$host = preg_replace('/^www\./', '', strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]));
if (!preg_match('/^[a-z0-9-]+(\.[a-z0-9-]+)+$/', $host)) $host = 'localhost.localdomain';
$headers = [
    'From' => "Say Cheese Website <noreply@$host>",
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];
if ($email !== '') $headers['Reply-To'] = $email; // Reply dabao to seedha customer ko

$subject = '=?UTF-8?B?' . base64_encode(preg_match('/^.{0,30}/us', $name, $m) ? "New enquiry: $service - {$m[0]}" : "New enquiry: $service") . '?=';
if (!@mail(SEND_TO, $subject, chunk_split(base64_encode($body)), $headers)) finish(500, false, 'Email could not be sent.');

@file_put_contents($log, implode("\n", [...$recent, time()]), LOCK_EX);
finish(200, true);
