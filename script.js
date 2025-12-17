// UI elements
const btStatus = document.getElementById("btStatus");
const netStatus = document.getElementById("netStatus");
const connectBtn = document.getElementById("connectBtn");

// ESP32 BLE UUIDs (must match Arduino code)
const ESP32_SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb";
const ESP32_CHARACTERISTIC_UUID = "0000ffe1-0000-1000-8000-00805f9b34fb";

let device;
let characteristic;

// Bluetooth support check
btStatus.innerText = ("bluetooth" in navigator) ? "Available" : "Not available";

// Internet status check
function updateInternetStatus() {
  netStatus.innerText = navigator.onLine ? "Online" : "Offline";
}

updateInternetStatus();
window.addEventListener("online", updateInternetStatus);
window.addEventListener("offline", updateInternetStatus);

// Connect to ESP32
async function connectToESP32() {
  try {
    btStatus.innerText = "Connecting";

    device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: "ESP32" }],
      optionalServices: [ESP32_SERVICE_UUID]
    });

    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(ESP32_SERVICE_UUID);
    characteristic = await service.getCharacteristic(ESP32_CHARACTERISTIC_UUID);

    btStatus.innerText = "Connected";

    onBluetoothConnected();

  } catch (error) {
    console.error(error);
    btStatus.innerText = "Connection failed";
  }
}

// After Bluetooth is connected
async function onBluetoothConnected() {
  // Automatically check internet
  if (navigator.onLine) {
    netStatus.innerText = "Online";
    await sendTrueToESP32();
  } else {
    netStatus.innerText = "Offline";
  }
}

// Send "true" to ESP32
async function sendTrueToESP32() {
  try {
    const encoder = new TextEncoder();
    await characteristic.writeValue(encoder.encode("true"));
    console.log('"true" sent to ESP32');
  } catch (error) {
    console.error("Failed to send data:", error);
  }
}

// Required one-time user action
connectBtn.addEventListener("click", () => {
  connectToESP32();
});
