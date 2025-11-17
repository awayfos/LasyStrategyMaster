# Script Gerado Automaticamente - Execute este arquivo
# Substitua SEU-USERNAME-REAL pelo seu username do GitHub

$username = "Awayfos"  # <-- EDITE AQUI
$token = "YOUR_GITHUB_TOKEN_HERE"
$repo = "LasyStrategyMaster"

git remote set-url origin "https://$token@github.com/$username/$repo.git"
git branch -M main
git push -u origin main
