<?php
/**
 * Обробник заявок сайту Spichak.
 * Підключення: у assets/js/config.js вкажіть endpoint: 'api/lead.php'.
 * Відправляє заявку на email і (за бажанням) у Telegram-чат менеджерів.
 */
declare(strict_types=1);

const LEAD_EMAIL = 'spichakmebli@gmail.com';
const MAIL_FROM = 'no-reply@spichak.com.ua';
// Telegram (необов'язково): токен бота та ID чату менеджерів
const TG_TOKEN = '';
const TG_CHAT_ID = '';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method']);
    exit;
}

// Honeypot
if (!empty($_POST['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

$clean = static function ($v, int $max = 2000): string {
    $v = is_string($v) ? $v : '';
    $v = trim(strip_tags($v));
    return mb_substr($v, 0, $max);
};

$type = $clean($_POST['type'] ?? 'lead', 32);
$phone = $clean($_POST['phone'] ?? '', 32);
$name = $clean($_POST['name'] ?? '', 120);

$digits = preg_replace('/\D+/', '', $phone);
if ($type !== 'review' && strlen((string)$digits) < 10) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'phone']);
    exit;
}
if ($type === 'review' && ($name === '' || $clean($_POST['message'] ?? '') === '')) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'review']);
    exit;
}

$labels = [
    'form' => 'Форма', 'name' => 'Ім’я', 'phone' => 'Телефон', 'email' => 'Email', 'channel' => 'Зв’язок',
    'message' => 'Повідомлення', 'context' => 'Контекст', 'page' => 'Сторінка',
    'utm_source' => 'utm_source', 'utm_medium' => 'utm_medium', 'utm_campaign' => 'utm_campaign',
    'utm_term' => 'utm_term', 'utm_content' => 'utm_content',
];
$lines = [];
foreach ($labels as $key => $label) {
    $val = $clean($_POST[$key] ?? '');
    if ($val !== '') {
        $lines[] = $label . ': ' . $val;
    }
}
if (!empty($_POST['answers'])) {
    $answers = json_decode((string)$_POST['answers'], true);
    if (is_array($answers)) {
        $lines[] = '— Відповіді калькулятора —';
        foreach ($answers as $k => $v) {
            $lines[] = $clean((string)$k, 120) . ': ' . $clean((string)$v, 500);
        }
    }
}
$subjectMap = ['quiz' => 'Розрахунок вартості', 'review' => 'Новий відгук', 'lead' => 'Нова заявка'];
$subject = ($subjectMap[$type] ?? 'Нова заявка') . ' — spichak.com.ua';
$text = implode("\n", $lines);

$sent = false;
$headers = 'From: Spichak <' . MAIL_FROM . ">\r\nContent-Type: text/plain; charset=utf-8\r\n";
if (function_exists('mail')) {
    $sent = @mail(LEAD_EMAIL, '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, $headers);
}

if (TG_TOKEN !== '' && TG_CHAT_ID !== '') {
    $ch = curl_init('https://api.telegram.org/bot' . TG_TOKEN . '/sendMessage');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => ['chat_id' => TG_CHAT_ID, 'text' => $subject . "\n\n" . $text],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
    ]);
    $res = curl_exec($ch);
    $sent = $sent || ($res !== false && curl_getinfo($ch, CURLINFO_HTTP_CODE) === 200);
    curl_close($ch);
}

if (!$sent) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'send']);
    exit;
}
echo json_encode(['ok' => true]);
