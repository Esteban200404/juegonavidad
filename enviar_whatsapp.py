import os
import sys
import time
import random
from urllib.parse import quote
import openpyxl
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException

EXCEL_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Navidad.xlsx")
PROFILE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "whatsapp_profile")
COUNTRY_CODE = "57"


def clean_phone(raw_phone: str) -> str:
    digits = "".join(ch for ch in str(raw_phone) if ch.isdigit())
    if len(digits) == 10:
        return COUNTRY_CODE + digits
    return digits


def load_assignments(reshuffle: bool = False):
    wb = openpyxl.load_workbook(EXCEL_FILE)
    ws = wb.active

    rows = []
    for row_idx in range(2, ws.max_row + 1):
        name = ws.cell(row=row_idx, column=1).value
        phone = ws.cell(row=row_idx, column=2).value
        target = ws.cell(row=row_idx, column=3).value
        code = ws.cell(row=row_idx, column=4).value
        if name is not None and str(name).strip():
            rows.append({
                "row": row_idx,
                "giver": str(name).strip(),
                "phone": clean_phone(phone),
                "receiver": str(target).strip() if target is not None and str(target).strip() else None,
                "code": str(code).strip() if code is not None and str(code).strip() else "",
            })

    if reshuffle or any(r["receiver"] is None for r in rows):
        rng = random.SystemRandom()
        names = [r["giver"] for r in rows]
        while True:
            assigned = names[:]
            rng.shuffle(assigned)
            if all(a != b for a, b in zip(names, assigned)):
                break
        for r, target in zip(rows, assigned):
            r["receiver"] = target
            ws.cell(row=r["row"], column=3).value = target
        try:
            wb.save(EXCEL_FILE)
            print("✔ Archivo Navidad.xlsx actualizado con el sorteo.")
        except PermissionError:
            print("⚠ No se pudo guardar Navidad.xlsx porque está abierto en Excel. Ciérralo y vuelve a intentar.")
            sys.exit(1)

    return rows


def wait_for_whatsapp_login(driver):
    print("\nAbriendo WhatsApp Web...")
    driver.get("https://web.whatsapp.com/")
    print("Si aparece el código QR, escanéalo desde tu celular en WhatsApp > Dispositivos vinculados.")
    print("Esperando a que cargue tu sesión de WhatsApp Web...")

    # Espera hasta 3 minutos a que aparezca el panel lateral de chats
    WebDriverWait(driver, 180).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, "div#pane-side, div[aria-label='Lista de chats'], div[aria-label='Chat list']"))
    )
    print("✔ Sesión de WhatsApp Web iniciada.\n")
    time.sleep(2)


def send_message(driver, phone: str, message: str) -> tuple[bool, str]:
    url = f"https://web.whatsapp.com/send?phone={phone}&text={quote(message)}"
    driver.get(url)

    # Esperar hasta 35 segundos a que cargue el chat o aparezca alerta de número inválido
    end_time = time.time() + 35
    while time.time() < end_time:
        # Verificar si WhatsApp indica que el número no es válido
        invalid_popups = driver.find_elements(
            By.XPATH,
            "//*[contains(text(), 'no es válido') or contains(text(), 'is invalid') or contains(text(), 'not on WhatsApp')]",
        )
        if invalid_popups:
            return False, "Número no válido o no registrado en WhatsApp"

        # Buscar el botón de enviar
        send_buttons = driver.find_elements(
            By.CSS_SELECTOR,
            "button[aria-label='Enviar'], button[aria-label='Send'], span[data-icon='send'], span[data-icon='wds-ic-send-filled']",
        )
        for btn in send_buttons:
            if btn.is_displayed():
                time.sleep(0.8)
                try:
                    btn.click()
                except Exception:
                    # Fallback: presionar Enter en la caja de texto
                    boxes = driver.find_elements(By.CSS_SELECTOR, "div[contenteditable='true'][data-tab='10']")
                    if boxes:
                        boxes[0].send_keys(Keys.ENTER)
                    else:
                        raise
                time.sleep(3)
                return True, "Enviado"

        time.sleep(1)

    # Último intento: buscar la caja de mensaje prellenada y presionar Enter
    boxes = driver.find_elements(By.CSS_SELECTOR, "div[contenteditable='true'][data-tab='10']")
    if boxes and boxes[0].is_displayed():
        boxes[0].send_keys(Keys.ENTER)
        time.sleep(3)
        return True, "Enviado (Enter)"

    return False, "Tiempo de espera agotado al cargar el chat"


def build_message(row: dict, app_url: str | None) -> str:
    if app_url:
        base = app_url.rstrip("/")
        code = row.get("code", "")
        return (
            f"Hola {row['giver']}! Entra al juego de Santa Secreto aqui: "
            f"{base}/?code={code} - Tu codigo unico es: {code}"
        )
    return f"Tu santa secreto es: {row['receiver']}"


def main():
    reshuffle = "--sortear" in sys.argv
    app_url = None
    if "--url" in sys.argv:
        idx = sys.argv.index("--url")
        if idx + 1 < len(sys.argv):
            app_url = sys.argv[idx + 1]

    rows = load_assignments(reshuffle=reshuffle)

    print("=" * 75)
    print("ASIGNACIÓN DE SANTA SECRETO (Navidad.xlsx)")
    print("=" * 75)
    for i, r in enumerate(rows, 1):
        msg = build_message(r, app_url)
        code_tag = f"[{r['code']}] " if r.get("code") else ""
        print(f"{i:2d}. {r['giver']:<15} {code_tag}(+{r['phone']}) --> {r['receiver']:<15} | \"{msg}\"")
    print("=" * 75)

    input("\nPresiona ENTER para abrir WhatsApp Web y comenzar el envío (o Ctrl+C para cancelar)...")

    chrome_options = Options()
    chrome_options.add_argument(f"--user-data-dir={PROFILE_DIR}")
    chrome_options.add_argument("--start-maximized")

    driver = webdriver.Chrome(options=chrome_options)
    sent_ok = []
    sent_fail = []

    try:
        wait_for_whatsapp_login(driver)

        for i, r in enumerate(rows, 1):
            msg = build_message(r, app_url)
            print(f"[{i}/{len(rows)}] Enviando a {r['giver']} (+{r['phone']})...", end=" ", flush=True)
            ok, detail = send_message(driver, r["phone"], msg)
            if ok:
                print(f"✔ {detail}")
                sent_ok.append(r["giver"])
            else:
                print(f"✘ {detail}")
                sent_fail.append((r["giver"], r["phone"], detail))
            time.sleep(2)

        print("\n" + "=" * 65)
        print(f"RESUMEN: {len(sent_ok)} enviados correctamente | {len(sent_fail)} fallidos")
        if sent_fail:
            print("Fallidos:")
            for name, phone, reason in sent_fail:
                print(f"  - {name} (+{phone}): {reason}")
        print("=" * 65)
        input("\nPresiona ENTER para cerrar el navegador...")
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
