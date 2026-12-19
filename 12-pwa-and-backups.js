"use strict";


let forgeDeferredInstallPrompt=null;
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();forgeDeferredInstallPrompt=event;document.querySelectorAll("[data-install-pwa]").forEach(b=>{b.disabled=false;b.textContent="Install FORGE"})});
window.addEventListener("appinstalled",()=>{forgeDeferredInstallPrompt=null;document.querySelectorAll("[data-install-pwa]").forEach(b=>{b.disabled=true;b.textContent="FORGE installed"})});
async function requestForgePersistentStorage(){
 if(!navigator.storage?.persist)return {supported:false,granted:false};
 let granted=false;try{granted=await navigator.storage.persist()}catch(e){}
 return {supported:true,granted};
}


document.addEventListener("click",async event=>{
 const t=event.target.closest("button");if(!t)return;
 if(t.id==="createEncryptedBackup"){openEncryptedExportDialog(false);return}
 if(t.id==="createDriveBackup"){openEncryptedExportDialog(true);return}
 if(t.id==="confirmEncryptedExport"){
  const pass=document.getElementById("backupExportPass")?.value||"",confirmPass=document.getElementById("backupExportConfirm")?.value||"";
  if(pass.length<12||pass!==confirmPass){alert(pass.length<12?"Use at least 12 characters.":"The passphrases do not match.");return}
  const drive=driveBackupAfterExport; t.disabled=true;t.textContent="Encrypting…";
  try{const result=await createEncryptedForgeBackup(pass);driveBackupAfterExport=false;closeModal();const msg=`Encrypted backup downloaded: ${result.filename} (${(result.bytes/1024).toFixed(1)} KB).`;if(drive){openModal(`<div class="alert good"><b>Encrypted backup prepared</b><p>${esc(result.filename)} has been downloaded to your device.</p></div><ol><li>Open Google Drive.</li><li>Choose New → File upload.</li><li>Select the downloaded .forgebackup file.</li><li>After upload, return here and mark the Drive backup as completed.</li></ol><div class="modal-foot"><a class="button-link" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener noreferrer">Open Google Drive ↗</a><button data-modal-close>Done</button></div>`,`Upload encrypted backup`)}else alert(msg);if(tab==="data")render()}catch(err){t.disabled=false;t.textContent="Encrypt & download";alert("Backup could not be created: "+err.message)}return;
 }
 if(t.id==="importEncryptedBackup"){document.getElementById("encryptedBackupFile")?.click();return}
 if(t.id==="confirmEncryptedImport"){
  const pass=document.getElementById("backupImportPass")?.value||"",file=pendingEncryptedBackupFile;if(!file){alert("Choose a backup file first.");return}
  t.disabled=true;t.textContent="Decrypting…";
  try{const payload=await decryptForgeBackup(file,pass);closeModal();stageDecryptedBackup(payload,file.name);pendingEncryptedBackupFile=null}catch(err){t.disabled=false;t.textContent="Decrypt & preview";const msg=document.getElementById("backupImportError");if(msg)msg.textContent=err.message;else alert(err.message)}return;
 }
 if(t.hasAttribute("data-mark-drive-backup")){state.settings.lastDriveBackupConfirmedAt=new Date().toISOString();save();render();return}
 if(t.hasAttribute("data-request-persistence")){const result=await requestForgePersistentStorage();alert(!result.supported?"This browser does not expose persistent storage controls.":result.granted?"Persistent storage was granted. This reduces automatic eviction risk, but cannot prevent manual browser-data deletion.":"The browser did not grant persistent storage. Keep verified encrypted backups outside the browser.");refreshSafetyDiagnostics();return}
 if(t.hasAttribute("data-install-pwa")){
  if(forgeDeferredInstallPrompt){forgeDeferredInstallPrompt.prompt();const choice=await forgeDeferredInstallPrompt.userChoice;forgeDeferredInstallPrompt=null;if(choice?.outcome==="accepted")t.textContent="Installing…";return}
  alert("To install FORGE, open the hosted HTTPS version in Chrome and use the browser menu → Install app / Add to Home screen. The standalone downloaded HTML file cannot register a service worker.");return;
 }
});
document.addEventListener("change",event=>{
 const input=event.target;
 if(input.id==="encryptedBackupFile"&&input.files?.[0]){
  pendingEncryptedBackupFile=input.files[0];const file=pendingEncryptedBackupFile;input.value="";
  openModal(`<p class="muted">Enter the passphrase used when this backup was created. FORGE does not send it anywhere.</p><label>Backup passphrase<input id="backupImportPass" type="password" autocomplete="current-password" placeholder="Enter backup passphrase"></label><p class="muted small" id="backupImportError" role="status"></p><div class="modal-foot"><button data-modal-close>Cancel</button><button class="primary" id="confirmEncryptedImport">Decrypt & preview</button></div>`,"Restore encrypted backup");
 }
});


// A single, versioned service-worker registration controls the application shell.
if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost" || location.hostname==="127.0.0.1")){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").then(()=>{
  const status=document.getElementById("pwaInstallStatus");if(status)status.textContent="Offline app shell registered · service worker active";
 }).catch(error=>{const status=document.getElementById("pwaInstallStatus");if(status)status.textContent="PWA setup needs attention: "+error.message;}),{once:true});
}
