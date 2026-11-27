
import time
import pyautogui

# Timer : 5 minutes
TIMER = 5 * 60

# Incantations LinkWave
prompts = [
    "Génère une image Linkwave personnage : harpe en or, yeux brillants, ambiance douce, fond blanc lumineux, style Pixar",
    "Génère une image Linkwave personnage : batterie transparente futuriste, baguettes laser, grand sourire, fond blanc",
    "Génère une image Linkwave personnage : guitare basse verte fluo, lunettes brillantes, pose groovy, fond blanc",
    "Génère une image Linkwave personnage : flûte de pan colorée, bras en éventail, visage joyeux, fond blanc pur",
    "Génère une image Linkwave personnage : cloche suspendue brillante, aura mystique, regard curieux, fond blanc",
    "Génère une image Linkwave personnage : kalimba en bois clair, air rêveur, bras tendus, fond blanc lumineux",
    "Génère une image Linkwave personnage : lyre antique, expression noble, posture fière, fond blanc pur",
    "Génère une image Linkwave personnage : didgeridoo sombre, sourire détendu, posture ancrée, fond blanc vibrant",
    "Génère une image Linkwave personnage : synthétiseur modulaire, bras robotiques, air concentré, fond blanc net",
    "Génère une image Linkwave personnage : guitare électrique argentée, yeux ouverts, pose rockstar, fond blanc pur",
    "Génère une image Linkwave personnage : steel drum coloré, sourire enjoué, ambiance caribéenne, fond blanc doux",
    "Génère une image Linkwave personnage : hang drum futuriste, yeux calmes, posture zen, fond blanc céleste",
    "Génère une image Linkwave personnage : saxophone noir mat, lunettes stylées, sourire confiant, fond blanc clair",
    "Génère une image Linkwave personnage : triangle doré, bras lumineux, regard sage, fond blanc pur"
]

print("🌀 Lancement dans 5 secondes...")
time.sleep(5)

for i, prompt in enumerate(prompts):
    print(f"[{i+1}/{len(prompts)}] Prompt : {prompt}")
    pyautogui.write(prompt)
    pyautogui.press("enter")
    if i < len(prompts) - 1:
        print(f"⏳ Attente de {TIMER // 60} minutes...")
        time.sleep(TIMER)

print("✅ Génération complète.")
