<?php
// The old directly accessible queue endpoint is retired. Queue data now comes
// from the authenticated pbxSnapshot action and resets use resetQueueStats.
http_response_code(403);
header('Content-Type: application/json');
header('Cache-Control: no-store');
echo json_encode(array('status' => 'error', 'message' => 'Use the authenticated Call Monitoring API.'));
