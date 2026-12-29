<?php
/** 从 Typecho 主题 PHP 中提取足迹数组并导出为 JSON。
 *  用法：php scripts/export-theme-data.php /path/to/blog/mulk
 */
$theme = $argv[1] ?? '/Users/junyao/工作文件/0. 王君尧个人文件/blog/mulk';
$outDir = dirname(__DIR__) . '/src/data';

function extractArrayFromFile(string $file, string $var): array {
    $lines = file($file);
    $start = -1;
    foreach ($lines as $i => $line) {
        if (preg_match('/\$' . preg_quote($var, '/') . '\s*=\s*array\s*\(/', $line)) {
            $start = $i;
            break;
        }
    }
    if ($start < 0) throw new RuntimeException("未找到 $var in $file");
    $code = '';
    $depth = 0;
    $begun = false;
    for ($i = $start; $i < count($lines); $i++) {
        $code .= $lines[$i];
        foreach (str_split($lines[$i]) as $ch) {
            if ($ch === '(') { $depth++; $begun = true; }
            elseif ($ch === ')') { $depth--; }
        }
        if ($begun && $depth <= 0) break;
    }
    $code = preg_replace('/^.*?=\s*/s', '', $code, 1);
    // 仅解析本地可信主题文件中截取出的数组字面量，不接受外部输入
    return eval('return ' . rtrim(trim($code), ';') . ';');
}

$footprints = extractArrayFromFile("$theme/footprint.php", 'footprints');
usort($footprints, fn($a, $b) => ($a['year'] * 100 + $a['month']) <=> ($b['year'] * 100 + $b['month']));

foreach (['footprints' => $footprints] as $name => $data) {
    file_put_contents("$outDir/$name.json", json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) . "\n");
    echo "$name.json: " . count($data) . " 组/条\n";
}
