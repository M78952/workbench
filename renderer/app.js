(function(){
'use strict';
const $=s=>document.querySelector(s);
const VIEWS=['files','bom','compare','phrases'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}

/* ================= i18n ================= */
const LANGS=[['zh-TW','繁體中文'],['zh-CN','简体中文'],['en','English'],['fr','Français'],['de','Deutsch'],['ja','日本語']];
const LI=Object.fromEntries(LANGS.map((l,i)=>[l[0],i]));
const D={
app:['工作臺','工作台','Workbench','Espace de travail','Arbeitsplatz','ワークベンチ'],
tabFiles:['文件分類','文件分类','Files','Fichiers','Dateien','ファイル'],
tabBom:['BOM 物料','BOM 物料','BOM materials','Nomenclature (BOM)','Stückliste (BOM)','BOM 部材'],
tabPh:['常用語','常用语','Phrasebook','Expressions','Redewendungen','定型文'],
uiLang:['界面語言','界面语言','Language','Langue','Sprache','表示言語'],
loading:['正在讀取數據…','正在读取数据…','Loading data…','Chargement…','Daten werden geladen…','読み込み中…'],
dExport:['導出數據','导出数据','Export data','Exporter','Exportieren','書き出し'],
dImport:['導入數據','导入数据','Import data','Importer','Importieren','読み込み'],
dFolder:['數據文件夾','数据文件夹','Data folder','Dossier des données','Datenordner','データフォルダ'],
dExported:['已導出到 {p}','已导出到 {p}','Exported to {p}','Exporté vers {p}','Exportiert nach {p}','{p} に書き出しました'],
dImported:['已合併導入：文件 {f} 個、物料 {b} 行、常用語 {p} 條','已合并导入：文件 {f} 个、物料 {b} 行、常用语 {p} 条','Merged: {f} files, {b} BOM rows, {p} phrases','Fusionné : {f} fichiers, {b} lignes BOM, {p} expressions','Zusammengeführt: {f} Dateien, {b} BOM-Zeilen, {p} Redewendungen','統合しました：ファイル {f} 件、BOM {b} 行、定型文 {p} 件'],
dImportBad:['這不是工作臺導出的數據文件','这不是工作台导出的数据文件','This isn’t a Workbench data file','Ce n’est pas un fichier de données de l’application','Keine Datendatei dieser Anwendung','このアプリのデータファイルではありません'],
openFail:['打不開：{e}','打不开：{e}','Couldn’t open: {e}','Impossible d’ouvrir : {e}','Öffnen fehlgeschlagen: {e}','開けません：{e}'],
noExec:['為安全起見，工作臺不會直接打開程序文件，請複製路徑後自行打開','为安全起见，工作台不会直接打开程序文件，请复制路径后自行打开','For safety, programs can’t be opened from here. Copy the path and open it yourself.','Par sécurité, les programmes ne s’ouvrent pas d’ici. Copiez le chemin.','Aus Sicherheitsgründen werden Programme nicht direkt geöffnet. Pfad kopieren.','安全のため、プログラムは直接開けません。パスをコピーしてください。'],
save:['保存','保存','Save','Enregistrer','Speichern','保存'],
cancel:['取消','取消','Cancel','Annuler','Abbrechen','キャンセル'],
edit:['編輯','编辑','Edit','Modifier','Bearbeiten','編集'],
del:['刪除','删除','Delete','Supprimer','Löschen','削除'],
confirmDel:['確認刪除','确认删除','Confirm delete','Confirmer','Wirklich löschen','削除する'],
copy:['複製','复制','Copy','Copier','Kopieren','コピー'],
copied:['已複製','已复制','Copied','Copié','Kopiert','コピーしました'],
all:['全部','全部','All','Tout','Alle','すべて'],
saved:['已保存','已保存','Saved','Enregistré','Gespeichert','保存しました'],
deleted:['已刪除','已删除','Deleted','Supprimé','Gelöscht','削除しました'],
saveFail:['保存失敗，請檢查磁盤空間後再試','保存失败，请检查磁盘空间后再试','Couldn’t save. Check disk space and try again.','Échec de l’enregistrement. Vérifiez l’espace disque.','Speichern fehlgeschlagen. Speicherplatz prüfen.','保存できませんでした。ディスク容量を確認してください。'],
more:['顯示更多','显示更多','Show more','Afficher plus','Mehr anzeigen','さらに表示'],
fCats:['分組','分组','Groups','Groupes','Gruppen','グループ'],
pCats:['分類','分类','Categories','Catégories','Kategorien','カテゴリ'],
gRename:['改名','改名','Rename','Renommer','Umbenennen','名前を変更'],
gAddHere:['添加到這個分組','添加到这个分组','Add to this group','Ajouter à ce groupe','Zu dieser Gruppe hinzufügen','このグループに追加'],
gDropHere:['這個分組還是空的，點「＋」添加，或把條目拖到這裡','这个分组还是空的，点“＋”添加，或把条目拖到这里','This group is empty. Use “+”, or drag entries here.','Groupe vide. Utilisez « + » ou glissez des éléments ici.','Leere Gruppe. „+“ verwenden oder Einträge hierher ziehen.','空のグループです。「＋」で追加するか、ここにドラッグしてください。'],
gDrag:['拖動可調整分組順序','拖动可调整分组顺序','Drag to reorder groups','Glisser pour réordonner','Zum Sortieren ziehen','ドラッグで並べ替え'],
gMoved:['已移到「{name}」','已移到“{name}”','Moved to “{name}”','Déplacé vers « {name} »','Nach „{name}“ verschoben','「{name}」に移動しました'],
fAll:['全部文件','全部文件','All files','Tous les fichiers','Alle Dateien','すべてのファイル'],
fUncat:['未分組','未分组','Ungrouped','Sans groupe','Ohne Gruppe','未分類'],
fAddCat:['＋ 新建分組','＋ 新建分组','+ New group','+ Nouveau groupe','+ Neue Gruppe','＋ グループを作成'],
fCatPh:['分組名稱','分组名称','Group name','Nom du groupe','Gruppenname','グループ名'],
fDelCatQ:['刪除分組「{name}」？裡面的條目會變成未分組。','删除分组“{name}”？里面的条目会变成未分组。','Delete group “{name}”? Its entries become Ungrouped.','Supprimer le groupe « {name} » ? Ses éléments passeront en « Sans groupe ».','Gruppe „{name}“ löschen? Die Einträge werden „Ohne Gruppe“.','グループ「{name}」を削除しますか？中の項目は未分類になります。'],
fAdd:['新增文件','新增文件','Add file','Ajouter un fichier','Datei hinzufügen','ファイルを追加'],
fEditT:['編輯文件','编辑文件','Edit file','Modifier le fichier','Datei bearbeiten','ファイルを編集'],
fBulk:['批量添加','批量添加','Bulk add','Ajout groupé','Mehrere hinzufügen','一括追加'],
fSearch:['搜索文件名、標籤、路徑','搜索文件名、标签、路径','Search name, tag or path','Rechercher nom, étiquette ou chemin','Name, Tag oder Pfad suchen','名前・タグ・パスで検索'],
fName:['文件名稱','文件名称','File name','Nom du fichier','Dateiname','ファイル名'],
fNameHint:['留空就用路徑最後一段','留空就用路径最后一段','Leave empty to use the end of the path','Vide : fin du chemin','Leer = Ende des Pfads','空欄ならパスの末尾を使用'],
fCat:['分組','分组','Group','Groupe','Gruppe','グループ'],
fTags:['標籤','标签','Tags','Étiquettes','Tags','タグ'],
fTagsHint:['多個標籤用逗號分隔','多个标签用逗号分隔','Separate tags with commas','Séparez par des virgules','Mit Komma trennen','カンマ区切り'],
fLoc:['鏈接或路徑','链接或路径','Link or path','Lien ou chemin','Link oder Pfad','リンクまたはパス'],
fLocPh:['例如 \\\\NAS\\項目\\合同.pdf、D:\\資料\\圖紙.dwg 或 https://…','例如 \\\\NAS\\项目\\合同.pdf、D:\\资料\\图纸.dwg 或 https://…','e.g. \\\\NAS\\Project\\contract.pdf, D:\\Docs\\plan.dwg or https://…','ex. \\\\NAS\\Projet\\contrat.pdf, D:\\Docs\\plan.dwg ou https://…','z. B. \\\\NAS\\Projekt\\Vertrag.pdf, D:\\Doku\\Plan.dwg oder https://…','例：\\\\NAS\\案件\\契約.pdf、D:\\資料\\図面.dwg、https://…'],
fNote:['備註','备注','Note','Remarque','Notiz','メモ'],
fOpen:['打開','打开','Open','Ouvrir','Öffnen','開く'],
fCopyPath:['複製路徑','复制路径','Copy path','Copier le chemin','Pfad kopieren','パスをコピー'],
fEmptyAll:['還沒有登記文件。點「新增文件」逐個添加，或用「批量添加」一次貼入多個路徑。','还没有登记文件。点“新增文件”逐个添加，或用“批量添加”一次贴入多个路径。','No files yet. Use “Add file”, or “Bulk add” to paste many paths at once.','Aucun fichier. Utilisez « Ajouter un fichier » ou « Ajout groupé » pour coller plusieurs chemins.','Noch keine Dateien. „Datei hinzufügen“ oder mit „Mehrere hinzufügen“ viele Pfade auf einmal einfügen.','まだファイルがありません。「ファイルを追加」または「一括追加」で複数のパスを貼り付けてください。'],
fEmpty:['沒有符合條件的文件','没有符合条件的文件','No matching files','Aucun fichier correspondant','Keine passenden Dateien','該当するファイルはありません'],
fBulkHint:['每行一個鏈接或文件路徑，文件名自動取最後一段。','每行一个链接或文件路径，文件名自动取最后一段。','One link or path per line. The name is taken from the last part.','Un lien ou chemin par ligne. Le nom est tiré de la dernière partie.','Ein Link oder Pfad pro Zeile. Der Name wird aus dem letzten Teil übernommen.','1 行に 1 つのリンクまたはパス。名前は末尾から取得します。'],
fBulkGo:['添加 {n} 個','添加 {n} 个','Add {n}','Ajouter {n}','{n} hinzufügen','{n} 件追加'],
fAdded:['已添加 {n} 個文件','已添加 {n} 个文件','Added {n} files','{n} fichiers ajoutés','{n} Dateien hinzugefügt','{n} 件追加しました'],
fCount:['{n} 個文件','{n} 个文件','{n} files','{n} fichiers','{n} Dateien','{n} 件'],
fSortNew:['最近更新','最近更新','Recently updated','Récents','Zuletzt geändert','更新順'],
fSortName:['按名稱','按名称','By name','Par nom','Nach Name','名前順'],
fNeed:['請填寫文件名稱或路徑','请填写文件名称或路径','Enter a name or a path','Saisissez un nom ou un chemin','Name oder Pfad eingeben','名前またはパスを入力してください'],
fExpand:['展開','展开','Expand','Déplier','Aufklappen','展開'],
fCollapse:['收起','收起','Collapse','Replier','Zuklappen','折りたたむ'],
fLoadingDir:['正在讀取文件夾…','正在读取文件夹…','Reading folder…','Lecture du dossier…','Ordner wird gelesen…','フォルダを読み込み中…'],
fDirEmpty:['文件夾是空的','文件夹是空的','This folder is empty','Ce dossier est vide','Dieser Ordner ist leer','フォルダは空です'],
fDirFail:['讀不了這個文件夾：{e}','读不了这个文件夹：{e}','Couldn’t read this folder: {e}','Lecture du dossier impossible : {e}','Ordner nicht lesbar: {e}','フォルダを読み込めません：{e}'],
fDirTrunc:['只顯示前 {n} 項','只显示前 {n} 项','showing the first {n}','{n} premiers affichés','erste {n} angezeigt','先頭 {n} 件を表示'],
fRefresh:['刷新','刷新','Refresh','Actualiser','Aktualisieren','更新'],
fItems:['共 {n} 項','共 {n} 项','{n} items','{n} éléments','{n} Einträge','{n} 件'],
g_dir:['文件夾','文件夹','Folders','Dossiers','Ordner','フォルダ'],
g_pdf:['PDF','PDF','PDF','PDF','PDF','PDF'],
g_word:['Word 文檔','Word 文档','Word documents','Documents Word','Word-Dokumente','Word 文書'],
g_excel:['Excel 表格','Excel 表格','Spreadsheets','Tableurs','Tabellen','Excel 表'],
g_ppt:['PPT 演示','PPT 演示','Presentations','Présentations','Präsentationen','プレゼン資料'],
g_cad:['圖紙（CAD / Visio）','图纸（CAD / Visio）','Drawings (CAD / Visio)','Plans (CAO / Visio)','Zeichnungen (CAD / Visio)','図面（CAD / Visio）'],
g_img:['圖片','图片','Images','Images','Bilder','画像'],
g_zip:['壓縮包','压缩包','Archives','Archives','Archive','圧縮ファイル'],
g_text:['文本','文本','Text files','Fichiers texte','Textdateien','テキスト'],
g_video:['音頻視頻','音频视频','Audio & video','Audio et vidéo','Audio & Video','音声・動画'],
g_other:['其他','其他','Other','Autres','Sonstige','その他'],
bImport:['導入 Excel / CSV','导入 Excel / CSV','Import Excel / CSV','Importer Excel / CSV','Excel / CSV importieren','Excel / CSV を取り込む'],
bAddRow:['手動添加','手动添加','Add manually','Ajouter manuellement','Manuell hinzufügen','手動で追加'],
bEditRow:['編輯物料','编辑物料','Edit item','Modifier l’article','Position bearbeiten','部材を編集'],
bSearch:['搜索物料編碼、名稱、型號、供應商','搜索物料编码、名称、型号、供应商','Search code, name, model, supplier','Rechercher code, désignation, modèle, fournisseur','Code, Bezeichnung, Modell, Lieferant suchen','品番・品名・型番・仕入先で検索'],
bRows:['物料條目','物料条目','Line items','Lignes','Positionen','明細数'],
bAmount:['採購總額','采购总额','Total spend','Montant total','Gesamtbetrag','購入総額'],
bSup:['供應商','供应商','Suppliers','Fournisseurs','Lieferanten','仕入先'],
bModels:['不同型號','不同型号','Distinct models','Modèles distincts','Verschiedene Modelle','型番数'],
bBatches:['導入批次','导入批次','Imports','Imports','Importe','取込バッチ'],
bAllSup:['全部供應商','全部供应商','All suppliers','Tous les fournisseurs','Alle Lieferanten','すべての仕入先'],
bAllProj:['全部項目','全部项目','All projects','Tous les projets','Alle Projekte','すべてのプロジェクト'],
bAllBatch:['全部物料','全部物料','All materials','Tous les articles','Alle Materialien','すべての部材'],
f_code:['物料編碼','物料编码','Material code','Code article','Materialnummer','品番'],
f_name:['物料名稱','物料名称','Description','Désignation','Bezeichnung','品名'],
f_model:['型號規格','型号规格','Model / spec','Modèle / spéc.','Modell / Spezifikation','型番・仕様'],
f_brand:['品牌廠家','品牌厂家','Brand','Marque','Hersteller','メーカー'],
f_unit:['單位','单位','Unit','Unité','Einheit','単位'],
f_qty:['數量','数量','Qty','Qté','Menge','数量'],
f_price:['單價','单价','Unit price','Prix unitaire','Einzelpreis','単価'],
f_amount:['金額','金额','Amount','Montant','Betrag','金額'],
f_currency:['幣種','币种','Currency','Devise','Währung','通貨'],
f_supplier:['供應商','供应商','Supplier','Fournisseur','Lieferant','仕入先'],
f_date:['採購日期','采购日期','Purchase date','Date d’achat','Bestelldatum','購入日'],
f_po:['採購單號','采购单号','PO number','N° de commande','Bestellnummer','発注番号'],
f_project:['項目','项目','Project','Projet','Projekt','プロジェクト'],
f_note:['備註','备注','Note','Remarque','Notiz','メモ'],
bEmpty:['還沒有物料數據。導入採購清單（Excel 或 CSV）後，就能按編碼、型號、供應商查詢。','还没有物料数据。导入采购清单（Excel 或 CSV）后，就能按编码、型号、供应商查询。','No materials yet. Import a purchase list (Excel or CSV) to search by code, model or supplier.','Aucun article. Importez une liste d’achats (Excel ou CSV) pour rechercher par code, modèle ou fournisseur.','Noch keine Materialien. Importieren Sie eine Einkaufsliste (Excel oder CSV), um nach Code, Modell oder Lieferant zu suchen.','部材データがありません。購入リスト（Excel / CSV）を取り込むと、品番・型番・仕入先で検索できます。'],
bNoMatch:['沒有符合條件的物料','没有符合条件的物料','No matching materials','Aucun article correspondant','Keine passenden Materialien','該当する部材はありません'],
bCols:['導入時能自動識別哪些列名？','导入时能自动识别哪些列名？','Which column headers are recognized?','Quels en-têtes sont reconnus ?','Welche Spaltenüberschriften werden erkannt?','どの列名が自動認識されますか？'],
bMapTitle:['確認列對應','确认列对应','Match columns','Associer les colonnes','Spalten zuordnen','列の対応を確認'],
bMapHint:['已自動識別 {n} 列，請檢查。不需要的列選「不導入」。','已自动识别 {n} 列，请检查。不需要的列选“不导入”。','{n} columns matched automatically. Check them; set unwanted ones to “Skip”.','{n} colonnes associées automatiquement. Vérifiez ; « Ignorer » pour les autres.','{n} Spalten automatisch zugeordnet. Bitte prüfen; nicht benötigte auf „Überspringen“.','{n} 列を自動で対応付けました。不要な列は「取り込まない」にしてください。'],
bSrc:['文件中的列','文件中的列','Column in file','Colonne du fichier','Spalte in Datei','ファイルの列'],
bField:['對應到','对应到','Maps to','Correspond à','Zuordnung','対応先'],
bExample:['示例','示例','Example','Exemple','Beispiel','例'],
bSkip:['不導入','不导入','Skip','Ignorer','Überspringen','取り込まない'],
bPreview:['預覽（前 5 行）','预览（前 5 行）','Preview (first 5 rows)','Aperçu (5 premières lignes)','Vorschau (erste 5 Zeilen)','プレビュー（先頭 5 行）'],
bBatchName:['批次名稱','批次名称','Import name','Nom de l’import','Importname','バッチ名'],
bGo:['導入 {n} 行','导入 {n} 行','Import {n} rows','Importer {n} lignes','{n} Zeilen importieren','{n} 行を取り込む'],
bNeedCol:['至少要對應「物料名稱」或「型號規格」其中一列','至少要对应“物料名称”或“型号规格”其中一列','Match at least the Description or Model column','Associez au moins Désignation ou Modèle','Mindestens Bezeichnung oder Modell zuordnen','品名または型番の列を少なくとも 1 つ対応付けてください'],
bImported:['已導入 {n} 行','已导入 {n} 行','Imported {n} rows','{n} lignes importées','{n} Zeilen importiert','{n} 行を取り込みました'],
bImporting:['正在導入…','正在导入…','Importing…','Import en cours…','Import läuft…','取り込み中…'],
bParsing:['正在讀取文件…','正在读取文件…','Reading file…','Lecture du fichier…','Datei wird gelesen…','読み込み中…'],
bParseFail:['讀不了這個文件，請確認是 .xlsx、.xls 或 .csv','读不了这个文件，请确认是 .xlsx、.xls 或 .csv','Couldn’t read this file. Use .xlsx, .xls or .csv.','Lecture impossible. Utilisez .xlsx, .xls ou .csv.','Datei nicht lesbar. Bitte .xlsx, .xls oder .csv verwenden.','読み込めません。.xlsx / .xls / .csv を使用してください。'],
bNoRows:['這個工作表裡沒有數據','这个工作表里没有数据','This sheet has no data','Cette feuille est vide','Dieses Blatt enthält keine Daten','このシートにはデータがありません'],
bSheet:['工作表','工作表','Sheet','Feuille','Blatt','シート'],
bManual:['手動錄入','手动录入','Manual entries','Saisies manuelles','Manuelle Einträge','手動入力'],
bShown:['顯示 {n} / {m} 條','显示 {n} / {m} 条','Showing {n} of {m}','{n} sur {m} affichées','{n} von {m} angezeigt','{m} 件中 {n} 件を表示'],
bHistory:['同型號的採購記錄','同型号的采购记录','Purchases of the same model','Achats du même modèle','Käufe desselben Modells','同じ型番の購入履歴'],
bLowest:['最低價','最低价','Lowest','Le moins cher','Günstigster','最安値'],
bOnly:['只有這一條記錄','只有这一条记录','Only this record','Seul enregistrement','Nur dieser Eintrag','この 1 件のみ'],
bDelBatchQ:['刪除「{name}」的 {n} 行？','删除“{name}”的 {n} 行？','Delete {n} rows from “{name}”?','Supprimer {n} lignes de « {name} » ?','{n} Zeilen aus „{name}“ löschen?','「{name}」の {n} 行を削除しますか？'],
bDelBatch:['刪除這批','删除这批','Delete import','Supprimer l’import','Import löschen','バッチ削除'],
pSearch:['搜索常用語（任意語言）','搜索常用语（任意语言）','Search phrases (any language)','Rechercher (toute langue)','Suchen (jede Sprache)','定型文を検索（どの言語でも）'],
pAdd:['新增常用語','新增常用语','Add phrase','Ajouter une expression','Redewendung hinzufügen','定型文を追加'],
pEditT:['編輯常用語','编辑常用语','Edit phrase','Modifier l’expression','Redewendung bearbeiten','定型文を編集'],
pShow:['顯示語言','显示语言','Show','Afficher','Anzeigen','表示'],
pHint:['不需要每種語言都填，可以之後再補。','不需要每种语言都填，可以之后再补。','You don’t need every language; fill in the rest later.','Inutile de remplir toutes les langues ; complétez plus tard.','Nicht alle Sprachen nötig; der Rest kann später ergänzt werden.','すべての言語を入力する必要はありません。後で追加できます。'],
pNeedOne:['至少填寫一種語言','至少填写一种语言','Fill in at least one language','Remplissez au moins une langue','Mindestens eine Sprache ausfüllen','少なくとも 1 言語を入力してください'],
pEmpty:['還沒有常用語，點「新增常用語」添加第一條。','还没有常用语，点“新增常用语”添加第一条。','No phrases yet. Use “Add phrase” to add the first one.','Aucune expression. Ajoutez la première.','Noch keine Redewendungen. Fügen Sie die erste hinzu.','定型文はまだありません。「定型文を追加」から追加してください。'],
pNoMatch:['沒有找到相關常用語','没有找到相关常用语','No matching phrases','Aucune expression correspondante','Keine passenden Redewendungen','該当する定型文はありません'],
pCount:['{n} 條','{n} 条','{n} phrases','{n} expressions','{n} Einträge','{n} 件'],
pMissing:['（未填寫）','（未填写）','(not filled in)','(non renseigné)','(nicht ausgefüllt)','（未入力）'],
rTitle:['檢索路徑','检索路径','Search folder','Dossier de recherche','Suchordner','検索フォルダ'],
rNone:['還沒有指定檢索路徑。選一個文件夾後，工作臺會讀取裡面的全部文件，可以直接瀏覽和搜索，不用逐個登記。','还没有指定检索路径。选一个文件夹后，工作台会读取里面的全部文件，可以直接浏览和搜索，不用逐个登记。','No search folder yet. Choose one and Workbench reads every file in it, so you can browse and search without adding them one by one.','Aucun dossier de recherche. Choisissez-en un : tous ses fichiers deviennent consultables sans les ajouter un par un.','Noch kein Suchordner. Wählen Sie einen aus, dann sind alle Dateien darin durchsuchbar, ohne sie einzeln hinzuzufügen.','検索フォルダが未設定です。フォルダを選ぶと、中のファイルをすべて読み込み、1 件ずつ登録しなくても閲覧・検索できます。'],
rPick:['選擇文件夾','选择文件夹','Choose folder','Choisir un dossier','Ordner wählen','フォルダを選択'],
rChange:['更換路徑','更换路径','Change folder','Changer de dossier','Ordner ändern','フォルダを変更'],
rRemove:['移除','移除','Remove','Retirer','Entfernen','解除'],
rRemoveQ:['不再使用這個檢索路徑？文件夾和裡面的文件不會被改動。','不再使用这个检索路径？文件夹和里面的文件不会被改动。','Stop using this search folder? The folder and its files are not changed.','Ne plus utiliser ce dossier ? Le dossier et ses fichiers ne sont pas modifiés.','Diesen Suchordner nicht mehr verwenden? Ordner und Dateien bleiben unverändert.','この検索フォルダの使用をやめますか？フォルダと中のファイルは変更されません。'],
rScanning:['正在掃描…','正在扫描…','Scanning…','Analyse…','Wird durchsucht…','スキャン中…'],
rStat:['{f} 個文件、{d} 個文件夾 · {t} 掃描','{f} 个文件、{d} 个文件夹 · {t} 扫描','{f} files, {d} folders · scanned {t}','{f} fichiers, {d} dossiers · analysé à {t}','{f} Dateien, {d} Ordner · durchsucht {t}','ファイル {f} 件、フォルダ {d} 件 · {t} スキャン'],
rTrunc:['文件太多，只收錄了前 {n} 項','文件太多，只收录了前 {n} 项','too many files: only the first {n} are indexed','trop de fichiers : seuls les {n} premiers sont indexés','zu viele Dateien: nur die ersten {n} sind erfasst','ファイルが多すぎるため先頭 {n} 件のみ'],
rFail:['讀不了檢索路徑：{e}','读不了检索路径：{e}','Couldn’t read the search folder: {e}','Lecture du dossier de recherche impossible : {e}','Suchordner nicht lesbar: {e}','検索フォルダを読み込めません：{e}'],
rFound:['檢索路徑中找到 {n} 個','检索路径中找到 {n} 个','{n} found in the search folder','{n} trouvés dans le dossier de recherche','{n} im Suchordner gefunden','検索フォルダ内で {n} 件'],
rRefreshed:['已刷新','已刷新','Refreshed','Actualisé','Aktualisiert','更新しました'],
fReveal:['所在位置','所在位置','Show in folder','Afficher dans le dossier','Im Ordner anzeigen','フォルダで表示'],
fPin:['登記到分組','登记到分组','Add to a group','Ajouter à un groupe','Zu Gruppe hinzufügen','グループに登録'],
fMissing:['找不到路徑','找不到路径','Path not found','Chemin introuvable','Pfad nicht gefunden','パスが見つかりません'],
fBrowseFile:['選擇文件…','选择文件…','Choose files…','Choisir des fichiers…','Dateien wählen…','ファイルを選択…'],
fBrowseDir:['選擇文件夾…','选择文件夹…','Choose folder…','Choisir un dossier…','Ordner wählen…','フォルダを選択…'],
fAddedDup:['已添加 {n} 個，另有 {m} 個已登記過','已添加 {n} 个，另有 {m} 个已登记过','Added {n}; {m} were already listed','{n} ajoutés ; {m} déjà présents','{n} hinzugefügt; {m} bereits vorhanden','{n} 件追加、{m} 件は登録済み'],
fDupAll:['已經登記過了','已经登记过了','Already listed','Déjà présent','Bereits vorhanden','登録済みです'],
fCollapseAll:['全部收起','全部收起','Collapse all','Tout replier','Alle zuklappen','すべて折りたたむ'],
fExpandAll:['全部展開','全部展开','Expand all','Tout déplier','Alle aufklappen','すべて展開'],
fRecent:['最近打開','最近打开','Recently opened','Ouverts récemment','Zuletzt geöffnet','最近開いた項目'],
fClear:['清空','清空','Clear','Effacer','Leeren','クリア'],
fDropTip:['也可以把文件或文件夾從資源管理器直接拖進來。','也可以把文件或文件夹从资源管理器直接拖进来。','You can also drag files or folders in from Explorer.','Vous pouvez aussi glisser des fichiers ou dossiers depuis l’Explorateur.','Dateien oder Ordner können auch aus dem Explorer hereingezogen werden.','エクスプローラーからファイルやフォルダをドラッグして追加することもできます。'],
bExport:['導出結果','导出结果','Export results','Exporter les résultats','Ergebnisse exportieren','結果を書き出す'],
bAbove:['比最低價高 {p}%','比最低价高 {p}%','{p}% above the lowest price','{p} % au-dessus du prix le plus bas','{p} % über dem günstigsten Preis','最安値より {p}% 高い'],
tabCmp:['比價','比价','Price check','Comparer les prix','Preisvergleich','価格比較'],
cPf:['平台','平台','Platforms','Plateformes','Plattformen','プラットフォーム'],
cHist:['最近比價','最近比价','Recent checks','Comparaisons récentes','Letzte Vergleiche','最近の比較'],
cHistNone:['還沒有比價記錄','还没有比价记录','No checks yet','Aucune comparaison','Noch keine Vergleiche','まだ履歴はありません'],
cQ:['輸入物料型號，例如 SFP-10G-LR','输入物料型号，例如 SFP-10G-LR','Part number, e.g. SFP-10G-LR','Référence, p. ex. SFP-10G-LR','Typenbezeichnung, z. B. SFP-10G-LR','型番を入力（例：SFP-10G-LR）'],
cQty:['數量','数量','Qty','Qté','Menge','数量'],
cGo:['開始比價','开始比价','Compare prices','Comparer','Preise vergleichen','比較する'],
cSet:['模型設置','模型设置','Model settings','Réglages du modèle','Modell-Einstellungen','モデル設定'],
cNoAI:['先設置大模型 API（服務商、模型和 API Key）才能比價','先设置大模型 API（服务商、模型和 API Key）才能比价','Set up the model API first (provider, model and API key)','Configurez d’abord l’API du modèle (fournisseur, modèle, clé)','Zuerst die Modell-API einrichten (Anbieter, Modell, API-Schlüssel)','先にモデル API（提供元・モデル・API キー）を設定してください'],
cNoPf:['至少選一個平台','至少选一个平台','Choose at least one platform','Choisissez au moins une plateforme','Mindestens eine Plattform wählen','プラットフォームを 1 つ以上選んでください'],
cLogin:['登錄','登录','Sign in','Connexion','Anmelden','ログイン'],
cLoginTip:['淘寶、京東、1688、拼多多一般要登錄後才能搜索。點「登錄」在彈出的窗口裡登錄一次，之後會記住。','淘宝、京东、1688、拼多多一般要登录后才能搜索。点「登录」在弹出的窗口里登录一次，之后会记住。','Taobao, JD, 1688 and Pinduoduo usually need you to sign in before searching. Click “Sign in” and log in once in the window that opens; it’s remembered.','Taobao, JD, 1688 et Pinduoduo demandent en général une connexion. Cliquez sur « Connexion » et connectez-vous une fois dans la fenêtre ; c’est mémorisé.','Taobao, JD, 1688 und Pinduoduo verlangen meist eine Anmeldung. Auf „Anmelden“ klicken und sich einmal im Fenster anmelden; das bleibt gespeichert.','Taobao・JD・1688・Pinduoduo は通常ログインが必要です。「ログイン」から一度ログインすれば記憶されます。'],
pf_lcsc:['立創商城','立创商城','LCSC (立创商城)','LCSC (立创商城)','LCSC (立创商城)','LCSC（立創商城）'],
pf_taobao:['淘寶/天貓','淘宝/天猫','Taobao / Tmall','Taobao / Tmall','Taobao / Tmall','淘宝 / 天猫'],
pf_jd:['京東','京东','JD.com','JD.com','JD.com','京東（JD）'],
pf_a1688:['1688','1688','1688','1688','1688','1688'],
pf_pdd:['拼多多','拼多多','Pinduoduo','Pinduoduo','Pinduoduo','拼多多'],
st_load:['正在打開搜索頁…','正在打开搜索页…','Opening the search page…','Ouverture de la page…','Suchseite wird geöffnet…','検索ページを開いています…'],
st_read:['讀到 {n} 個商品，正在用 AI 整理…','读到 {n} 个商品，正在用 AI 整理…','Found {n} listings, sorting them out with AI…','{n} annonces trouvées, analyse par l’IA…','{n} Angebote gefunden, KI wertet aus…','{n} 件の商品を AI で整理中…'],
st_need:['需要登錄或驗證：點「打開窗口」處理好後，再點「繼續」','需要登录或验证：点「打开窗口」处理好后，再点「继续」','Needs sign-in or a check: click “Open window”, finish it, then “Continue”','Connexion ou vérification requise : « Ouvrir la fenêtre », puis « Continuer »','Anmeldung oder Prüfung nötig: „Fenster öffnen“, erledigen, dann „Weiter“','ログインまたは認証が必要です。「ウィンドウを開く」で済ませてから「続行」'],
st_empty:['沒有找到商品','没有找到商品','No listings found','Aucune annonce trouvée','Keine Angebote gefunden','商品が見つかりません'],
st_fail:['失敗：{e}','失败：{e}','Failed: {e}','Échec : {e}','Fehlgeschlagen: {e}','失敗：{e}'],
st_ai:['AI 整理失敗：{e}','AI 整理失败：{e}','AI step failed: {e}','Échec de l’IA : {e}','KI-Auswertung fehlgeschlagen: {e}','AI の整理に失敗：{e}'],
st_done:['{n} 個商品，{m} 個符合條件','{n} 个商品，{m} 个符合条件','{n} listings, {m} match your filters','{n} annonces, {m} correspondent','{n} Angebote, {m} passen','{n} 件中 {m} 件が条件に合致'],
cShow:['打開窗口','打开窗口','Open window','Ouvrir la fenêtre','Fenster öffnen','ウィンドウを開く'],
cGoOn:['繼續','继续','Continue','Continuer','Weiter','続行'],
cRetry:['重試','重试','Retry','Réessayer','Erneut','再試行'],
cExact:['只要型號完全一致','只要型号完全一致','Exact part number only','Référence exacte uniquement','Nur exakte Typenbezeichnung','型番が完全一致のみ'],
cOfficial:['只看官方/自營/旗艦店','只看官方/自营/旗舰店','Official / flagship stores only','Boutiques officielles uniquement','Nur offizielle Shops','公式・直営店のみ'],
cMinRate:['好評率不低於 %','好评率不低于 %','Min. positive rating %','Avis positifs min. %','Mind. positive Bewertungen %','高評価率の下限 %'],
cMinSales:['銷量不低於','销量不低于','Min. sales','Ventes min.','Mind. Verkäufe','販売数の下限'],
cStrict:['沒有好評或銷量數據的也排除','没有好评或销量数据的也排除','Also exclude listings without rating or sales data','Exclure aussi les annonces sans données','Auch Angebote ohne Daten ausschließen','評価・販売数データのないものも除外'],
cSort:['排序','排序','Sort','Tri','Sortierung','並べ替え'],
cSortPrice:['價格從低到高','价格从低到高','Price, low to high','Prix croissant','Preis aufsteigend','価格の安い順'],
cSortSales:['銷量從高到低','销量从高到低','Sales, high to low','Ventes décroissantes','Verkäufe absteigend','販売数の多い順'],
cSortRate:['好評率從高到低','好评率从高到低','Rating, high to low','Avis décroissants','Bewertung absteigend','評価の高い順'],
cExtra:['額外要求','额外要求','Other requirements','Autres exigences','Weitere Anforderungen','その他の条件'],
cExtraPh:['給 AI 參考，例如：要原裝正品、能開發票、發貨快','给 AI 参考，例如：要原装正品、能开发票、发货快','For the AI, e.g. genuine only, invoice needed, fast shipping','Pour l’IA, p. ex. d’origine, facture, livraison rapide','Für die KI, z. B. Originalware, Rechnung, schneller Versand','AI への条件（例：純正品、領収書可、発送が早い）'],
cBest:['最優惠','最优惠','Best deal','Meilleure offre','Bestes Angebot','おすすめ'],
cByAI:['AI 推薦','AI 推荐','picked by AI','choisi par l’IA','von der KI gewählt','AI 推奨'],
cByPrice:['符合條件的最低價','符合条件的最低价','Lowest price matching your filters','Prix le plus bas correspondant','Günstigster passender Preis','条件に合う最安値'],
cRepick:['按當前條件重新推薦','按当前条件重新推荐','Pick again with these filters','Rechoisir avec ces filtres','Mit diesen Filtern neu wählen','この条件で選び直す'],
cPicking:['AI 正在挑選…','AI 正在挑选…','AI is picking…','L’IA choisit…','KI wählt aus…','AI が選定中…'],
cPickFail:['AI 推薦失敗（{e}），這裡按價格選出','AI 推荐失败（{e}），这里按价格选出','AI pick failed ({e}); chosen by price instead','Échec de l’IA ({e}) ; choisi par le prix','KI-Auswahl fehlgeschlagen ({e}); nach Preis gewählt','AI の選定に失敗（{e}）。価格で選びました'],
cAlt:['也可以考慮：','也可以考虑：','Also worth a look:','À considérer aussi :','Auch interessant:','ほかの候補：'],
cNone:['沒有符合條件的商品，可以放寬篩選條件看看。','没有符合条件的商品，可以放宽筛选条件看看。','Nothing matches your filters. Try relaxing them.','Rien ne correspond. Essayez d’assouplir les filtres.','Nichts passt. Filter lockern.','条件に合う商品がありません。条件を緩めてみてください。'],
cHistBom:['BOM 裡的歷史最低採購價：{p}（{s}，{d}）','BOM 里的历史最低采购价：{p}（{s}，{d}）','Lowest price paid in your BOM: {p} ({s}, {d})','Prix le plus bas payé (BOM) : {p} ({s}, {d})','Niedrigster bezahlter Preis (BOM): {p} ({s}, {d})','BOM 上の過去最安購入価格：{p}（{s}、{d}）'],
cColTitle:['商品','商品','Listing','Annonce','Angebot','商品'],
cColShop:['店鋪','店铺','Store','Boutique','Shop','ショップ'],
cColPrice:['單價','单价','Unit price','Prix unitaire','Stückpreis','単価'],
cColSales:['銷量','销量','Sales','Ventes','Verkäufe','販売数'],
cColRate:['好評','好评','Rating','Avis','Bewertung','評価'],
cColMatch:['型號','型号','Part no.','Référence','Typ','型番'],
cOpenItem:['打開商品','打开商品','Open listing','Ouvrir l’annonce','Angebot öffnen','商品を開く'],
cCopyLink:['複製鏈接','复制链接','Copy link','Copier le lien','Link kopieren','リンクをコピー'],
cShowOut:['顯示不符合條件的 {n} 個','显示不符合条件的 {n} 个','Show {n} that don’t match','Afficher les {n} exclues','{n} unpassende anzeigen','条件外の {n} 件を表示'],
cHideOut:['隱藏不符合條件的','隐藏不符合条件的','Hide non-matching','Masquer les exclues','Unpassende ausblenden','条件外を隠す'],
cCount:['共 {n} 個商品，{m} 個符合條件','共 {n} 个商品，{m} 个符合条件','{n} listings, {m} match','{n} annonces, {m} correspondent','{n} Angebote, {m} passen','全 {n} 件、条件に合うもの {m} 件'],
w_noMatch:['型號不符','型号不符','different part','autre référence','anderes Teil','型番違い'],
w_similar:['相近型號','相近型号','similar part','référence proche','ähnliches Teil','類似型番'],
w_noPrice:['沒有價格','没有价格','no price','pas de prix','kein Preis','価格なし'],
w_rate:['好評率低','好评率低','low rating','avis faibles','niedrige Bewertung','評価が低い'],
w_sales:['銷量低','销量低','low sales','peu de ventes','wenig Verkäufe','販売数が少ない'],
w_official:['非官方店','非官方店','not official','non officielle','nicht offiziell','公式店ではない'],
w_nodata:['缺少數據','缺少数据','no data','pas de données','keine Daten','データなし'],
cOfficialTag:['官方/自營','官方/自营','official','officielle','offiziell','公式'],
cEmpty:['輸入物料型號後點「開始比價」。工作臺會打開選中的平台搜索，讀取各家店鋪的價格、銷量和好評，由大模型整理後挑出最優惠的。','输入物料型号后点「开始比价」。工作台会打开选中的平台搜索，读取各家店铺的价格、销量和好评，由大模型整理后挑出最优惠的。','Enter a part number and click “Compare prices”. Workbench searches the chosen platforms, reads each store’s price, sales and rating, and the model picks the best deal.','Saisissez une référence puis « Comparer ». L’application cherche sur les plateformes choisies, lit prix, ventes et avis de chaque boutique, et le modèle choisit la meilleure offre.','Typenbezeichnung eingeben und „Preise vergleichen“ klicken. Die gewählten Plattformen werden durchsucht, Preis, Verkäufe und Bewertung jedes Shops gelesen, und das Modell wählt das beste Angebot.','型番を入力して「比較する」を押すと、選んだプラットフォームを検索し、各ショップの価格・販売数・評価を読み取って、モデルが最もお得な商品を選びます。'],
cNoItems:['這次沒有讀到商品。','这次没有读到商品。','No listings were read this time.','Aucune annonce lue.','Diesmal keine Angebote gelesen.','今回は商品を読み取れませんでした。'],
bCmp:['比價','比价','Compare prices','Comparer les prix','Preise vergleichen','価格比較'],
sTitle:['大模型設置','大模型设置','Model API','API du modèle','Modell-API','モデル API'],
sProv:['服務商','服务商','Provider','Fournisseur','Anbieter','提供元'],
sp_claude:['Claude（Anthropic）','Claude（Anthropic）','Claude (Anthropic)','Claude (Anthropic)','Claude (Anthropic)','Claude（Anthropic）'],
sp_deepseek:['DeepSeek','DeepSeek','DeepSeek','DeepSeek','DeepSeek','DeepSeek'],
sp_qwen:['通義千問','通义千问','Qwen (Alibaba)','Qwen (Alibaba)','Qwen (Alibaba)','通義千問（Qwen）'],
sp_kimi:['Kimi（月之暗面）','Kimi（月之暗面）','Kimi (Moonshot)','Kimi (Moonshot)','Kimi (Moonshot)','Kimi（Moonshot）'],
sp_other:['其他（兼容 OpenAI 格式）','其他（兼容 OpenAI 格式）','Other (OpenAI-compatible)','Autre (compatible OpenAI)','Andere (OpenAI-kompatibel)','その他（OpenAI 互換）'],
sBase:['接口地址','接口地址','API address','Adresse de l’API','API-Adresse','API アドレス'],
sBaseClaude:['留空表示官方地址；用中轉服務時填在這裡','留空表示官方地址；用中转服务时填在这里','Leave empty for the official address, or enter a relay address','Vide = adresse officielle ; sinon adresse relais','Leer = offizielle Adresse; sonst Relay-Adresse','空欄で公式アドレス。中継サービスはここに入力'],
sModel:['模型','模型','Model','Modèle','Modell','モデル'],
sKeyKeep:['已保存，不修改請留空','已保存，不修改请留空','Saved; leave empty to keep it','Enregistrée ; laisser vide pour la garder','Gespeichert; leer lassen zum Behalten','保存済み。変更しない場合は空欄'],
sKeyTip:['API Key 只保存在這台電腦上，用 Windows 加密存儲，導出數據時不會帶上。每次比價按用量向服務商計費。','API Key 只保存在这台电脑上，用 Windows 加密存储，导出数据时不会带上。每次比价按用量向服务商计费。','The API key stays on this PC, encrypted by Windows, and is never exported. Your provider bills each check by usage.','La clé reste sur ce PC, chiffrée par Windows, et n’est jamais exportée. Chaque comparaison est facturée par le fournisseur.','Der Schlüssel bleibt verschlüsselt auf diesem PC und wird nie exportiert. Jeder Vergleich wird vom Anbieter nach Nutzung berechnet.','API キーはこの PC に Windows の暗号化で保存され、書き出しには含まれません。比較ごとに提供元の従量課金が発生します。'],
sTest:['測試連接','测试连接','Test connection','Tester','Verbindung testen','接続テスト'],
sTestOk:['連接正常（{m}）','连接正常（{m}）','Connection works ({m})','Connexion OK ({m})','Verbindung OK ({m})','接続 OK（{m}）'],
sTestFail:['連接失敗：{e}','连接失败：{e}','Connection failed: {e}','Échec de connexion : {e}','Verbindung fehlgeschlagen: {e}','接続失敗：{e}'],
e_nokey:['還沒有填 API Key','还没有填 API Key','No API key yet','Pas encore de clé API','Noch kein API-Schlüssel','API キーが未入力です'],
e_nomodel:['還沒有填模型','还没有填模型','No model set','Aucun modèle','Kein Modell','モデルが未入力です'],
e_nobase:['接口地址不對','接口地址不对','Invalid API address','Adresse API invalide','Ungültige API-Adresse','API アドレスが正しくありません'],
e_auth:['API Key 無效或沒有權限','API Key 无效或没有权限','API key invalid or not allowed','Clé API invalide ou non autorisée','API-Schlüssel ungültig oder ohne Berechtigung','API キーが無効か権限がありません'],
e_rate:['請求太頻繁或額度不足','请求太频繁或额度不足','Too many requests or out of credit','Trop de requêtes ou crédit épuisé','Zu viele Anfragen oder kein Guthaben','リクエスト過多または残高不足'],
e_model:['找不到這個模型或接口','找不到这个模型或接口','Model or address not found','Modèle ou adresse introuvable','Modell oder Adresse nicht gefunden','モデルまたはアドレスが見つかりません'],
e_net:['連不上（檢查網絡或代理）','连不上（检查网络或代理）','Can’t connect (check network or proxy)','Connexion impossible (réseau/proxy)','Keine Verbindung (Netz/Proxy prüfen)','接続できません（ネットワーク・プロキシを確認）'],
e_timeout:['超時','超时','Timed out','Délai dépassé','Zeitüberschreitung','タイムアウト'],
e_refusal:['模型拒絕了這個請求','模型拒绝了这个请求','The model declined the request','Le modèle a refusé','Das Modell hat abgelehnt','モデルが要求を拒否しました'],
e_badjson:['模型返回的內容看不懂','模型返回的内容看不懂','The model’s reply couldn’t be read','Réponse du modèle illisible','Antwort des Modells unlesbar','モデルの応答を解釈できません'],
e_long:['返回內容太長被截斷','返回内容太长被截断','Reply was cut off (too long)','Réponse tronquée','Antwort abgeschnitten','応答が長すぎて途中で切れました'],
e_http:['接口出錯','接口出错','API error','Erreur API','API-Fehler','API エラー'],
e_read:['讀不了頁面','读不了页面','Couldn’t read the page','Lecture de la page impossible','Seite nicht lesbar','ページを読み取れません'],
e_bad:['參數不對','参数不对','Bad request','Requête invalide','Ungültige Anfrage','不正なリクエスト'],
cat_greet:['問候寒暄','问候寒暄','Greetings','Salutations','Begrüßung','あいさつ'],
cat_site:['現場施工','现场施工','On site','Sur site','Vor Ort','現場作業'],
cat_safety:['安全','安全','Safety','Sécurité','Sicherheit','安全'],
cat_meeting:['會議溝通','会议沟通','Meetings','Réunions','Besprechungen','会議'],
cat_email:['郵件','邮件','Email','E-mail','E-Mail','メール'],
cat_logistics:['採購物流','采购物流','Purchasing & delivery','Achats et livraison','Einkauf & Lieferung','調達・物流'],
cat_other:['其他','其他','Other','Autre','Sonstiges','その他'],
};
let lang=(()=>{try{const v=localStorage.getItem('tw-lang');if(v&&v in LI)return v}catch(e){}
  const n=(navigator.language||'').toLowerCase();
  if(n.startsWith('zh'))return /cn|sg|hans/.test(n)?'zh-CN':'zh-TW';
  for(const c of ['en','fr','de','ja'])if(n.startsWith(c))return c;
  return 'zh-TW'})();
function t(k,v){const a=D[k];let s=a?(a[LI[lang]]||a[0]):k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s}
const fmtDate=ms=>{if(!ms)return '';try{return new Intl.DateTimeFormat(lang,{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms))}catch(e){return new Date(ms).toISOString().slice(0,10)}};
const fmtNum=(v,d=2)=>{if(v==null||v==='')return '';try{return new Intl.NumberFormat(lang,{maximumFractionDigits:d}).format(v)}catch(e){return String(v)}};

/* ================= local store (same calls as the web version's shared db) ================= */
function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function localDb(initial){
  const data={files:{},config:{},bom:{},phrases:{},compare:{}};
  for(const c in data)if(initial&&initial[c]&&typeof initial[c]==='object')data[c]=initial[c];
  const listeners={};
  const notify=c=>(listeners[c]||[]).forEach(fn=>{try{fn()}catch(e){console.error(e)}});
  const persist=async c=>{await window.api.save(c,data[c]);notify(c)};
  const clone=o=>JSON.parse(JSON.stringify(o));
  const snapDoc=(c,id)=>{const b=(data[c]||{})[id];return {id,exists:!!b,data:()=>b,metadata:{fromCache:false,hasPendingWrites:false}}};
  const docRef=(c,id)=>({id,
    set:async b=>{data[c][id]=clone(b);await persist(c)},
    update:async b=>{if(!data[c][id])throw {code:'invalid_argument'};Object.assign(data[c][id],clone(b));await persist(c)},
    delete:async()=>{delete data[c][id];await persist(c)},
    onSnapshot:fn=>{const h=()=>fn(snapDoc(c,id));(listeners[c]=listeners[c]||[]).push(h);setTimeout(h,0);return()=>{}}});
  return {
    collection:c=>({doc:id=>docRef(c,id||newId()),
      onSnapshot:fn=>{const h=()=>{const docs=Object.keys(data[c]).map(id=>snapDoc(c,id));fn({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}})};(listeners[c]=listeners[c]||[]).push(h);setTimeout(h,0);return()=>{}}}),
    doc:p=>{const [c,id]=p.split('/');return docRef(c,id)},
    replaceAll:fresh=>{for(const c in data){data[c]=fresh&&fresh[c]&&typeof fresh[c]==='object'?fresh[c]:{};notify(c)}},
  };
}

/* ================= state ================= */
const DEFAULT_CATS=[
 {id:'tech',name:{'zh-TW':'技術方案','zh-CN':'技术方案',en:'Technical proposals',fr:'Propositions techniques',de:'Technische Konzepte',ja:'技術提案'}},
 {id:'contract',name:{'zh-TW':'合同與商務','zh-CN':'合同与商务',en:'Contracts & commercial',fr:'Contrats et commercial',de:'Verträge & Kaufmännisches',ja:'契約・商務'}},
 {id:'purchase',name:{'zh-TW':'採購與報價','zh-CN':'采购与报价',en:'Purchasing & quotes',fr:'Achats et devis',de:'Einkauf & Angebote',ja:'調達・見積'}},
 {id:'drawing',name:{'zh-TW':'圖紙','zh-CN':'图纸',en:'Drawings',fr:'Plans',de:'Zeichnungen',ja:'図面'}},
 {id:'test',name:{'zh-TW':'測試與驗收','zh-CN':'测试与验收',en:'Testing & acceptance',fr:'Essais et réception',de:'Tests & Abnahme',ja:'試験・検収'}},
 {id:'standard',name:{'zh-TW':'規範與標準','zh-CN':'规范与标准',en:'Specs & standards',fr:'Normes et spécifications',de:'Normen & Vorgaben',ja:'規格・基準'}},
 {id:'training',name:{'zh-TW':'培訓資料','zh-CN':'培训资料',en:'Training',fr:'Formation',de:'Schulung',ja:'研修資料'}},
 {id:'minutes',name:{'zh-TW':'會議紀要','zh-CN':'会议纪要',en:'Meeting minutes',fr:'Comptes rendus',de:'Protokolle',ja:'議事録'}},
];
const PCATS=['greet','site','safety','meeting','email','logistics','other'];
const FIELDS=['code','name','model','brand','unit','qty','price','amount','currency','supplier','date','po','project','note'];
const NUMF=new Set(['qty','price','amount']);
const S={db:null,loading:true,
 files:[],cats:null,bomDocs:[],rows:[],batches:[],phrases:[],
 fCat:'all',fQ:'',fSort:'new',fForm:null,
 bQ:'',bSup:'',bProj:'',bBatch:'',bSort:{k:'date',d:-1},bLimit:200,bOpen:null,bPanel:null,imp:null,
 pCat:'all',pQ:'',pShow:new Set(LANGS.map(l=>l[0])),pForm:null,confirm:null,
 dirOpen:new Set(),dirCache:{},grpClosed:new Set(),grpLimit:{},fClosed:new Set(),
 root:newRoot(''),rootLimit:100,pstat:{},recent:[]};
try{const v=JSON.parse(localStorage.getItem('tw-recent')||'null');if(Array.isArray(v))S.recent=v.filter(x=>x&&typeof x.p==='string').slice(0,8)}catch(e){}
try{if(localStorage.getItem('tw-fsort')==='name')S.fSort='name'}catch(e){}
try{const v=JSON.parse(localStorage.getItem('tw-fclosed')||'null');if(Array.isArray(v))S.fClosed=new Set(v.map(String))}catch(e){}
const saveClosed=()=>{try{localStorage.setItem('tw-fclosed',JSON.stringify([...S.fClosed]))}catch(e){}};
try{const v=JSON.parse(localStorage.getItem('tw-pshow')||'null');if(Array.isArray(v)&&v.length)S.pShow=new Set(v.filter(x=>x in LI))}catch(e){}

const cats=()=>S.cats||DEFAULT_CATS;
const catName=c=>!c?t('fUncat'):typeof c.name==='string'?c.name:(c.name[lang]||c.name['zh-TW']||Object.values(c.name)[0]||'');

async function W(fn,okMsg){
  if(!S.db)return false;
  try{await fn();if(okMsg)toast(okMsg);return true}
  catch(e){console.error(e);toast(t('saveFail'));return false}
}
async function copyText(s){try{await window.api.copy(s);toast(t('copied'))}catch(e){toast(t('saveFail'))}}
async function openLoc(p){
  const r=await window.api.open(p).catch(e=>({ok:false,reason:String(e&&e.message||e)}));
  if(r&&r.ok){pushRecent(p);return}
  if(r&&r.reason==='exec')toast(t('noExec'));else toast(t('openFail',{e:(r&&r.reason)||''}));
}

/* ================= shell ================= */
function applyStatic(){
  document.documentElement.lang=lang;
  document.title=t('app');
  document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));
  document.querySelectorAll('[data-ip]').forEach(el=>el.placeholder=t(el.dataset.ip)+(el.type==='search'?'   (Ctrl+F)':''));
  $('#lang').innerHTML=LANGS.map(([c,l])=>`<option value="${c}" ${c===lang?'selected':''}>${l}</option>`).join('');
}
$('#lang').addEventListener('change',e=>{lang=e.target.value;try{localStorage.setItem('tw-lang',lang)}catch(err){}applyStatic();renderAll()});
function setView(v){
  if(!VIEWS.includes(v))v='files';
  VIEWS.forEach(x=>{$('#v-'+x).hidden=x!==v});
  document.querySelectorAll('.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.v===v?'page':'false'));
  try{localStorage.setItem('tw-view',v)}catch(e){}
}
window.addEventListener('hashchange',()=>setView(location.hash.slice(1)));
function renderData(){renderFiles();renderBom();renderPhrases();renderCompare()}
function renderAll(){renderData();renderRecent();renderFileForm();renderBomPanel();renderPhraseForm();renderCmpFilters();renderCmpSet()}
const emptyBox=(msg,actions)=>`<div class="empty">${S.loading?esc(t('loading')):esc(msg)}${actions&&!S.loading?`<div class="actions">${actions}</div>`:''}</div>`;

$('#d-export').onclick=async()=>{try{const p=await window.api.exportData();if(p)toast(t('dExported',{p}))}catch(e){toast(t('saveFail'))}};
$('#d-import').onclick=async()=>{
  try{const r=await window.api.importData();if(!r)return;
    if(r.error){toast(t('dImportBad'));return}
    const fresh=await window.api.load();S.db.replaceAll(fresh);
    toast(t('dImported',{f:r.counts.f,b:r.counts.b,p:r.counts.p}));
  }catch(e){toast(t('saveFail'))}
};
$('#d-folder').onclick=()=>window.api.openDataDir();

/* ================= shared helpers ================= */
// Search: every word typed must appear somewhere (name, path, tag …), in any order.
const terms=q=>String(q||'').toLowerCase().split(/\s+/).filter(Boolean);
function hl(s,q){
  s=String(s==null?'':s);const ts=terms(q);if(!ts.length)return esc(s);
  const low=s.toLowerCase(),marks=[];
  ts.forEach(x=>{const i=low.indexOf(x);if(i>=0)marks.push([i,i+x.length])});
  if(!marks.length)return esc(s);
  marks.sort((a,b)=>a[0]-b[0]);
  let out='',pos=0;
  for(const [a,b] of marks){if(a<pos)continue;out+=esc(s.slice(pos,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';pos=b}
  return out+esc(s.slice(pos));
}
const fmtTime=ms=>{try{return new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(ms))}catch(e){return ''}};
const curView=()=>VIEWS.find(v=>!$('#v-'+v).hidden)||'files';
const isLocal=p=>/^[a-z]:[\\/]/i.test(p);
function newRoot(p){return {path:p||'',items:null,keys:null,names:null,files:0,dirs:0,truncated:0,scanning:false,error:'',at:0}}
const joinP=(root,rel,name)=>[root.replace(/[\\/]+$/,''),rel,name].filter(Boolean).join(root.includes('/')&&!root.includes('\\')?'/':'\\');
// Re-render the file list unless a name is being typed into it.
const softRender=()=>{if(!/^(gren:|grp-add|cat-add)/.test(S.confirm||''))renderFiles()};

/* ---- recently opened ---- */
function pushRecent(p){S.recent=[{p,at:Date.now()}].concat(S.recent.filter(x=>x.p!==p)).slice(0,8);try{localStorage.setItem('tw-recent',JSON.stringify(S.recent))}catch(e){}renderRecent()}
function renderRecent(){
  const box=$('#f-recent');box.hidden=!S.recent.length;
  box.innerHTML=S.recent.length?`<span class="lbl">${esc(t('fRecent'))}</span>`+S.recent.map(x=>{const f=S.files.find(y=>y.loc===x.p);return `<button class="chip rc" data-act="open" data-text="${esc(x.p)}" title="${esc(x.p)}">${esc(f?f.name:baseName(x.p))}</button>`}).join('')+`<button class="cpy" data-act="recent-clear">${esc(t('fClear'))}</button>`:'';
}

/* ---- which registered paths exist, and which are folders ---- */
let statBusy=false,statAgain=false;
async function checkPaths(){
  if(statBusy){statAgain=true;return}
  statBusy=true;
  try{
    const list=[...new Set(S.files.map(f=>f.loc).filter(l=>l&&!isUrl(l)))];
    const loc=list.filter(isLocal),net=list.filter(p=>!isLocal(p));
    const next={};net.forEach(p=>{if(S.pstat[p])next[p]=S.pstat[p]});
    Object.assign(next,await window.api.statPaths(loc)||{});S.pstat=next;softRender();
    if(net.length){Object.assign(S.pstat,await window.api.statPaths(net)||{});softRender()}
  }catch(e){console.error(e)}
  statBusy=false;if(statAgain){statAgain=false;checkPaths()}
}

/* ---- search folder: one folder the app indexes so everything in it can be browsed and searched ---- */
async function scanRoot(quiet){
  const R=S.root,p=R.path;if(!p||R.scanning)return;
  R.scanning=true;renderRoot();
  let r;try{r=await window.api.scan(p)}catch(e){r={ok:false,reason:String(e&&e.message||e)}}
  if(S.root!==R)return; // the folder was changed while scanning
  R.scanning=false;
  if(r&&r.ok){R.items=r.items;R.names=r.items.map(it=>it[0].toLowerCase());R.keys=r.items.map((it,i)=>(it[1]?it[1].toLowerCase()+'\\':'')+R.names[i]);
    R.files=r.files;R.dirs=r.dirs;R.truncated=r.truncated?r.items.length:0;R.at=Date.now();R.error=''}
  else{R.items=R.keys=R.names=null;R.error=(r&&r.reason)||'?'}
  softRender();
  if(!quiet&&r&&r.ok)toast(t('rRefreshed'));
}
async function refreshAll(){
  S.dirCache={};renderFiles();checkPaths();
  if(S.root.path)await scanRoot(false);else toast(t('rRefreshed'));
}

/* ---- add paths as entries (dragged in, picked in a dialog, or pinned from the search folder) ---- */
async function addPaths(paths,cat){
  const clean=[...new Set(paths.map(p=>String(p||'').trim().replace(/^"|"$/g,'')).filter(Boolean))];
  const have=new Set(S.files.map(f=>String(f.loc||'').toLowerCase()));
  const fresh=clean.filter(p=>!have.has(p.toLowerCase()));
  if(!fresh.length){toast(t('fDupAll'));return 0}
  let n=0;
  const ok=await W(async()=>{for(const loc of fresh){await S.db.collection('files').doc().set({name:baseName(loc)||loc,loc,cat:cat||'',tags:[],note:'',at:Date.now()});n++}});
  if(ok){const m=clean.length-fresh.length;toast(m?t('fAddedDup',{n,m}):t('fAdded',{n}))}
  if(n)checkPaths();
  return n;
}
function extPaths(dt){
  const out=[];
  for(const f of dt.files||[]){const p=window.api.pathOf(f);if(p)out.push(p)}
  if(!out.length)(dt.getData('text/uri-list')||dt.getData('text/plain')||'').split(/\r?\n/).forEach(x=>{
    x=x.trim();if(!x||x.startsWith('#'))return;
    if(/^file:\/\//i.test(x)){try{x=decodeURIComponent(new URL(x).pathname).replace(/^\/([a-z]:)/i,'$1').replace(/\//g,'\\')}catch(e){return}}
    if(isUrl(x)||isLocal(x)||/^\\\\[^\\]/.test(x))out.push(x)});
  return out;
}

/* ================= FILES ================= */
function baseName(p){let s=String(p||'').trim().split(/[?#]/)[0].replace(/[\\/]+$/,'');s=s.split(/[\\/]/).pop()||s;try{s=decodeURIComponent(s)}catch(e){}return s}
function ftype(f){const st=S.pstat[f.loc];if(st&&st.ok&&st.isDir)return['DIR','plain'];
  const s=String(f.loc||f.name||'').toLowerCase().split(/[?#]/)[0];const m=s.match(/\.([a-z0-9]{1,5})$/);const e=m?m[1]:'';
  if(e==='pdf')return['PDF','bad'];if(/^docx?$/.test(e))return['DOC','info'];if(/^(xlsx?|csv)$/.test(e))return['XLS','ok'];if(/^pptx?$/.test(e))return['PPT','warn'];
  if(/^(dwg|dxf|vsdx?)$/.test(e))return[e.toUpperCase().slice(0,4),'violet'];if(/^(zip|rar|7z)$/.test(e))return['ZIP','plain'];if(/^(png|jpe?g|gif|webp|bmp)$/.test(e))return['IMG','plain'];
  if(/^https?:/.test(s))return['LINK','info'];if(!e&&f.loc&&!(st&&st.ok))return['DIR','plain'];return['FILE','plain']}
const isUrl=s=>/^https?:\/\//i.test(String(s||''));
const fileKey=f=>[f.name,f.loc,f.note].concat(f.tags||[]).join('\n').toLowerCase();
function renderFiles(){
  const R=S.root;
  if(S.fCat==='_root'&&!R.path)S.fCat='all';
  const ids=new Set(cats().map(c=>c.id));
  const count=id=>S.files.filter(f=>id==='all'?true:id==='_none'?!ids.has(f.cat):f.cat===id).length;
  const items=[['all',t('fAll')]];
  if(R.path)items.push(['_root',baseName(R.path)]);
  cats().forEach(c=>items.push([c.id,catName(c),c]));
  if(count('_none'))items.push(['_none',t('fUncat')]);
  $('#f-cats').innerHTML=items.map(([id,nm,c])=>{const conf=S.confirm==='cat:'+id,isRoot=id==='_root';
    return `<div class="catrow"><button class="cat" data-fcat="${esc(id)}" aria-pressed="${S.fCat===id}" ${isRoot?`title="${esc(R.path)}"`:''} ${id!=='all'&&!isRoot?`data-drop-cat="${id==='_none'?'':esc(id)}"`:''}><span class="nm">${esc(nm)}${isRoot?` <span class="pill plain">${esc(t('rTitle'))}</span>`:''}</span><span class="n">${isRoot?(R.items?fmtNum(R.files,0):''):count(id)}</span></button>${c?`<button class="cat-x" data-act="cat-del" data-id="${esc(id)}" aria-label="${esc(t('del'))} ${esc(nm)}" title="${esc(t('del'))}">×</button>`:''}</div>${conf?`<div class="panel" style="padding:8px 10px;margin:2px 0 6px;font-size:12.5px">${esc(t('fDelCatQ',{name:nm}))}<div style="display:flex;gap:6px;margin-top:6px"><button class="btn sm danger" data-act="cat-del-yes" data-id="${esc(id)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button></div></div>`:''}`}).join('');
  $('#f-catadd').innerHTML=S.confirm==='cat-add'?`<form class="catadd" id="catadd-form"><input class="field" id="catadd-name" placeholder="${esc(t('fCatPh'))}" maxlength="40" required><button class="btn sm primary">${esc(t('save'))}</button></form>`:`<button class="cat" data-act="cat-add" style="color:var(--info)">${esc(t('fAddCat'))}</button>`;
  const tc={};S.files.forEach(f=>(f.tags||[]).forEach(x=>{tc[x]=(tc[x]||0)+1}));
  const top=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,16);
  $('#f-tagcloud').innerHTML=top.map(([x,n])=>`<button class="tag" data-tag="${esc(x)}">#${esc(x)} <span class="mono" style="margin-left:3px;opacity:.7">${n}</span></button>`).join('');
  $('#f-tagcloud').closest('.tagh').hidden=!top.length;

  renderRoot();
  const q=S.fQ,ts=terms(q);
  const hits=renderRootHits(ts);
  if(S.fCat==='_root'){$('#f-count').innerHTML='';$('#f-list').innerHTML='';return}
  const inCat=f=>S.fCat==='all'?true:S.fCat==='_none'?!ids.has(f.cat):f.cat===S.fCat;
  const xs=S.files.filter(f=>{if(!inCat(f))return false;if(!ts.length)return true;const k=fileKey(f);return ts.every(x=>k.includes(x))});
  xs.sort(S.fSort==='name'?(a,b)=>String(a.name).localeCompare(String(b.name),lang):(a,b)=>(b.at||0)-(a.at||0));
  const many=S.fCat==='all'&&!ts.length&&S.files.length&&cats().length>1;
  $('#f-count').innerHTML=(S.files.length?`<span>${esc(t('fCount',{n:xs.length}))}</span>`:'')+(many?`<span class="sp"></span><button class="cpy" data-act="fg-all-close">${esc(t('fCollapseAll'))}</button><button class="cpy" data-act="fg-all-open">${esc(t('fExpandAll'))}</button>`:'');
  const cmap=Object.fromEntries(cats().map(c=>[c.id,c]));
  if(!S.files.length){$('#f-list').innerHTML=ts.length&&hits?'':emptyBox(t('fEmptyAll')+' '+t('fDropTip'),`<button class="btn" data-act="f-bulk">${esc(t('fBulk'))}</button><button class="btn primary" data-act="f-add">${esc(t('fAdd'))}</button>`);return}
  if(!xs.length){$('#f-list').innerHTML=hits?'':emptyBox(t('fEmpty'));return}
  // Groups in the user's order; "Ungrouped" last, only when something is in it.
  const sec=S.fCat==='all'?cats().map(c=>({id:c.id,c})).concat(count('_none')?[{id:'',c:null}]:[])
    :S.fCat==='_none'?[{id:'',c:null}]:[{id:S.fCat,c:cmap[S.fCat]}];
  const inSec=(f,id)=>id===''?!ids.has(f.cat):f.cat===id;
  let html='<div class="fgrps">';
  for(const {id,c} of sec){
    const fs=xs.filter(f=>inSec(f,id));
    if(q&&!fs.length)continue;
    const key=id||'_none',closed=!q&&S.fClosed.has(key),nm=c?catName(c):t('fUncat');
    const ren=S.confirm==='gren:'+id,dconf=S.confirm==='gdel:'+id;
    html+=`<section class="fgrp" data-drop-cat="${esc(id)}" ${id?`data-gsec="${esc(id)}"`:''}>
      <div class="fgh ${closed?'closed':''}" ${id&&!ren?`draggable="true" data-gid="${esc(id)}" title="${esc(t('gDrag'))}"`:''}>
        ${id?'<span class="grip" aria-hidden="true">⋮⋮</span>':'<span class="grip"></span>'}
        ${ren?`<form class="gren" id="gren-form" data-id="${esc(id)}"><input class="field" id="gren-name" value="${esc(nm)}" maxlength="40" required><button class="btn sm primary">${esc(t('save'))}</button><button type="button" class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button></form>`
          :`<button class="fgt" data-act="fg-toggle" data-key="${esc(key)}" aria-expanded="${!closed}"><span class="chev">${closed?'▸':'▾'}</span>${esc(nm)}<span class="n">${fs.length}</span></button>`}
        <span class="sp"></span>
        ${dconf?`<span class="gq">${esc(t('fDelCatQ',{name:nm}))}</span><button class="btn sm danger" data-act="cat-del-yes" data-id="${esc(id)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button>`
          :ren?'':`<span class="gact"><button class="btn sm ghost" data-act="g-add" data-id="${esc(id)}" title="${esc(t('gAddHere'))}">＋</button>${id?`<button class="btn sm ghost" data-act="g-ren" data-id="${esc(id)}">${esc(t('gRename'))}</button><button class="btn sm ghost" data-act="g-del" data-id="${esc(id)}">${esc(t('del'))}</button>`:''}</span>`}
      </div>
      ${closed?'':`<div class="fgb">${fs.length?fs.map(f=>fileRow(f,q)).join(''):`<div class="fgempty">${esc(t('gDropHere'))}</div>`}</div>`}
    </section>`;
  }
  html+=S.confirm==='grp-add'?`<form class="catadd panel" id="grpadd-form"><input class="field" id="grpadd-name" placeholder="${esc(t('fCatPh'))}" maxlength="40" required><button class="btn sm primary">${esc(t('save'))}</button><button type="button" class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button></form>`
    :(S.fCat==='all'&&!q?`<button class="btn ghost gnew" data-act="grp-add">${esc(t('fAddCat'))}</button>`:'');
  $('#f-list').innerHTML=html+'</div>';
  const gi=$('#gren-name')||$('#grpadd-name');if(gi){gi.focus();gi.select()}
}
// The search folder, shown above the groups: its contents by type, like any expanded folder entry.
function renderRoot(){
  const box=$('#f-root'),R=S.root;
  if(!(S.fCat==='all'||S.fCat==='_root')||S.fQ){box.innerHTML='';return}
  if(!R.path){box.innerHTML=S.loading?'':`<div class="rootnone"><span>${esc(t('rNone'))}</span><button class="btn sm primary" data-act="root-pick">${esc(t('rPick'))}</button></div>`;return}
  const closed=S.fCat!=='_root'&&S.fClosed.has('_root'),conf=S.confirm==='root-rm';
  const stat=R.scanning?t('rScanning'):R.items?t('rStat',{f:fmtNum(R.files,0),d:fmtNum(R.dirs,0),t:fmtTime(R.at)})+(R.truncated?' · '+t('rTrunc',{n:fmtNum(R.truncated,0)}):''):'';
  box.innerHTML=`<section class="fgrp rootsec"><div class="fgh ${closed?'closed':''}"><span class="grip"></span>
    <button class="fgt" data-act="fg-toggle" data-key="_root" aria-expanded="${!closed}" title="${esc(R.path)}"><span class="chev">${closed?'▸':'▾'}</span>${esc(baseName(R.path))}<span class="pill plain">${esc(t('rTitle'))}</span></button>
    <span class="rstat">${esc(stat)}</span><span class="sp"></span>
    ${conf?`<span class="gq">${esc(t('rRemoveQ'))}</span><button class="btn sm danger" data-act="root-remove-yes">${esc(t('rRemove'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button>`
      :`<span class="gact"><button class="btn sm ghost" data-act="open" data-text="${esc(R.path)}">${esc(t('fOpen'))}</button><button class="btn sm ghost" data-act="root-pick">${esc(t('rChange'))}</button><button class="btn sm ghost" data-act="root-remove">${esc(t('rRemove'))}</button></span><button class="btn sm" data-act="root-refresh" ${R.scanning?'disabled':''}>${esc(t('fRefresh'))}</button>`}
    </div>${closed?'':`<div class="tree roottree"><div class="rpath mono" title="${esc(R.path)}">${esc(R.path)}</div>${R.error?`<div class="tnote err">${esc(t('rFail',{e:R.error}))}</div>`:dirTree(R.path,1,true)}</div>`}</section>`;
}
// While searching: everything in the search folder whose name or sub-path matches. Name matches first.
function renderRootHits(ts){
  const box=$('#f-rootq'),R=S.root;
  if(!ts.length||!R.items||!(S.fCat==='all'||S.fCat==='_root')){box.innerHTML='';return 0}
  const a=[],b=[],first=ts[0];
  for(let i=0;i<R.keys.length;i++){const k=R.keys[i];if(ts.every(x=>k.includes(x)))(R.names[i].includes(first)?a:b).push(i)}
  const idx=a.concat(b);
  if(!idx.length){box.innerHTML=S.fCat==='_root'?emptyBox(t('fEmpty')):'';return 0}
  const lim=S.rootLimit;
  box.innerHTML=`<section class="fgrp"><div class="fgh"><span class="grip"></span><span class="fgt static">${esc(t('rFound',{n:fmtNum(idx.length,0)}))}</span></div><div class="tree hits">${idx.slice(0,lim).map(i=>hitItem(R.items[i])).join('')}${idx.length>lim?`<button class="btn sm ghost tmore" data-act="root-more">${esc(t('more'))} (${idx.length-lim})</button>`:''}</div></section>`;
  return idx.length;
}
function hitItem(it){
  const full=joinP(S.root.path,it[1],it[0]);const [b,bc]=BADGE[typeOf({name:it[0],isDir:!!it[2]})];
  return `<div class="titem hit" draggable="true" data-path="${esc(full)}"><span class="ft ${bc}">${b}</span>
    <div class="tname link" data-act="open" data-text="${esc(full)}" role="button" tabindex="0" title="${esc(full)}">${hl(it[0],S.fQ)}${it[1]?`<span class="tdir">${hl(it[1],S.fQ)}</span>`:''}</div>${pathActs(full)}</div>`;
}
const pathActs=p=>`<span class="tact"><button class="btn sm" data-act="open" data-text="${esc(p)}">${esc(t('fOpen'))}</button><button class="btn sm ghost" data-act="reveal" data-text="${esc(p)}">${esc(t('fReveal'))}</button><button class="btn sm ghost" data-act="copy" data-text="${esc(p)}">${esc(t('fCopyPath'))}</button><button class="btn sm ghost" data-act="pin" data-text="${esc(p)}" title="${esc(t('fPin'))}">＋</button></span>`;
function fileRow(f,q){const[ft,fc]=ftype(f);const conf=S.confirm==='file:'+f.id;
    const isDir=ft==='DIR',open=isDir&&S.dirOpen.has(f.loc),st=S.pstat[f.loc],missing=!!st&&st.ok===false,local=f.loc&&!isUrl(f.loc);
    return `<div class="frow" draggable="true" data-fid="${esc(f.id)}"><span class="ft ${fc}">${ft}</span>
      <div style="min-width:0"><div class="fname ${isDir?'clickable':f.loc?'link':''}" title="${esc(f.name)}" ${isDir?`data-act="dir-toggle" data-key="${esc(f.loc)}" role="button" tabindex="0" aria-expanded="${open}"`:f.loc?`data-act="open" data-text="${esc(f.loc)}" role="button" tabindex="0"`:''}>${isDir?`<span class="chev">${open?'▾':'▸'}</span>`:''}${hl(f.name,q)}</div>${f.loc?`<div class="floc" title="${esc(f.loc)}">${hl(f.loc,q)}</div>`:''}
        <div class="fsub">${missing?`<span class="pill bad">${esc(t('fMissing'))}</span>`:''}${(f.tags||[]).map(x=>`<button class="tag" data-tag="${esc(x)}">#${hl(x,q)}</button>`).join('')}${f.note?`<span>${hl(f.note,q)}</span>`:''}<span class="mono" style="color:var(--faint)">${fmtDate(f.at)}</span></div></div>
      <div class="fact">${conf?`<button class="btn sm danger" data-act="file-del-yes" data-id="${esc(f.id)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button>`:
        `<span class="sec">${local?`<button class="btn sm ghost" data-act="reveal" data-text="${esc(f.loc)}">${esc(t('fReveal'))}</button><button class="btn sm ghost" data-act="copy" data-text="${esc(f.loc)}">${esc(t('fCopyPath'))}</button>`:''}<button class="btn sm ghost" data-act="file-edit" data-id="${esc(f.id)}">${esc(t('edit'))}</button><button class="btn sm ghost" data-act="file-del" data-id="${esc(f.id)}">${esc(t('del'))}</button></span>${isDir?`<button class="btn sm ${open?'':'primary'}" data-act="dir-toggle" data-key="${esc(f.loc)}">${esc(open?t('fCollapse'):t('fExpand'))}</button>`:''}${f.loc?`<button class="btn sm" data-act="open" data-text="${esc(f.loc)}">${esc(t('fOpen'))}</button>`:''}`}</div></div>${open?`<div class="tree">${dirTree(f.loc,1)}</div>`:''}`;
}

/* ---- folder contents, grouped by file type ---- */
const TYPEG=[['dir',null],['pdf',/^pdf$/],['word',/^(docx?|docm|dotx?|rtf|odt|wps)$/],['excel',/^(xlsx?|xlsm|xlsb|csv|ods|et)$/],['ppt',/^(pptx?|pptm|ppsx?|odp|dps)$/],
  ['cad',/^(dwg|dxf|dwf|vsdx?|vsd)$/],['img',/^(png|jpe?g|gif|bmp|webp|tiff?|svg|heic)$/],['zip',/^(zip|rar|7z|tar|gz|tgz|bz2|xz)$/],
  ['text',/^(txt|md|log|json|xml|ini|cfg|conf|ya?ml)$/],['video',/^(mp4|mov|avi|mkv|wmv|mp3|wav|m4a|flac)$/],['other',null]];
const BADGE={dir:['DIR','plain'],pdf:['PDF','bad'],word:['DOC','info'],excel:['XLS','ok'],ppt:['PPT','warn'],cad:['CAD','violet'],img:['IMG','plain'],zip:['ZIP','plain'],text:['TXT','plain'],video:['AV','plain'],other:['FILE','plain']};
function typeOf(en){if(en.isDir)return 'dir';const m=en.name.toLowerCase().match(/\.([a-z0-9]{1,6})$/);const e=m?m[1]:'';for(const [g,re] of TYPEG)if(re&&re.test(e))return g;return 'other'}
function fmtSize(b){if(b==null)return '';const u=['B','KB','MB','GB','TB'];let i=0;while(b>=1024&&i<u.length-1){b/=1024;i++}return (i?b.toFixed(b<10?1:0):b)+' '+u[i]}
async function loadDir(p){
  S.dirCache[p]={loading:true};
  try{const r=await window.api.listDir(p);S.dirCache[p]=r&&r.ok?{entries:r.entries,truncated:r.truncated}:{error:(r&&r.reason)||'?'}}
  catch(e){S.dirCache[p]={error:String(e&&e.message||e)}}
  softRender();
}
function dirTree(p,depth,noBar){
  const c=S.dirCache[p];
  if(!c){loadDir(p);return `<div class="tnote">${esc(t('fLoadingDir'))}</div>`}
  if(c.loading)return `<div class="tnote">${esc(t('fLoadingDir'))}</div>`;
  if(c.error)return `<div class="tnote err">${esc(t('fDirFail',{e:c.error}))} <button class="btn sm ghost" data-act="dir-refresh" data-key="${esc(p)}">${esc(t('fRefresh'))}</button></div>`;
  if(!c.entries.length)return `<div class="tnote">${esc(t('fDirEmpty'))}</div>`;
  const groups={};c.entries.forEach(en=>{const g=typeOf(en);(groups[g]=groups[g]||[]).push(en)});
  let h=depth===1&&!noBar?`<div class="tbar"><span>${esc(t('fItems',{n:c.entries.length}))}${c.truncated?' · '+esc(t('fDirTrunc',{n:c.truncated})):''}</span><button class="btn sm ghost" data-act="dir-refresh" data-key="${esc(p)}">${esc(t('fRefresh'))}</button></div>`:'';
  for(const [g] of TYPEG){const xs=groups[g];if(!xs)continue;
    xs.sort((a,b)=>a.name.localeCompare(b.name,lang,{numeric:true}));
    const key=p+'|'+g,closed=S.grpClosed.has(key),lim=S.grpLimit[key]||100;
    h+=`<div class="tgrp"><button class="tgh" data-act="grp-toggle" data-key="${esc(key)}" aria-expanded="${!closed}"><span class="chev">${closed?'▸':'▾'}</span>${esc(t('g_'+g))}<span class="n">${xs.length}</span></button>`;
    if(!closed){h+=xs.slice(0,lim).map(en=>dirItem(en,depth)).join('');
      if(xs.length>lim)h+=`<button class="btn sm ghost tmore" data-act="grp-more" data-key="${esc(key)}">${esc(t('more'))} (${xs.length-lim})</button>`}
    h+='</div>';
  }
  return h;
}
function dirItem(en,depth){
  const [b,bc]=BADGE[typeOf(en)];const open=en.isDir&&S.dirOpen.has(en.path);
  return `<div class="titem" draggable="true" data-path="${esc(en.path)}"><span class="ft ${bc}">${b}</span>
    <div class="tname ${en.isDir?'clickable':'link'}" title="${esc(en.path)}" role="button" tabindex="0" ${en.isDir?`data-act="dir-toggle" data-key="${esc(en.path)}" aria-expanded="${open}"`:`data-act="open" data-text="${esc(en.path)}"`}>${en.isDir?`<span class="chev">${open?'▾':'▸'}</span>`:''}${esc(en.name)}</div>
    <span class="tmeta mono">${en.isDir?'':fmtSize(en.size)}</span><span class="tmeta mono">${en.mtime?fmtDate(en.mtime):''}</span>${pathActs(en.path)}</div>
    ${open?`<div class="tsub">${depth<10?dirTree(en.path,depth+1):''}</div>`:''}`;
}
function catOptions(sel){return cats().map(c=>`<option value="${esc(c.id)}" ${c.id===sel?'selected':''}>${esc(catName(c))}</option>`).join('')+`<option value="" ${!sel?'selected':''}>${esc(t('fUncat'))}</option>`}
function renderFileForm(){
  const F=S.fForm,box=$('#f-form');
  if(!F){box.innerHTML='';return}
  const defCat=S.fCat!=='all'&&S.fCat!=='_none'?S.fCat:(cats()[0]||{}).id;
  if(F.mode==='bulk'){
    box.innerHTML=`<form class="panel" id="bulk-form"><h4>${esc(t('fBulk'))}</h4><div class="formgrid">
      <label class="wide">${esc(t('fBulkHint'))}<textarea class="field mono" id="fb-text" rows="6" placeholder="\\\\NAS\\...\\a.pdf&#10;D:\\...\\b.xlsx&#10;https://..."></textarea></label>
      <label>${esc(t('fCat'))}<select class="field" id="fb-cat">${catOptions(defCat)}</select></label>
      <label>${esc(t('fTags'))}<input class="field" id="fb-tags" placeholder="${esc(t('fTagsHint'))}"></label></div>
      <div class="formfoot"><span class="hint"></span><button type="button" class="btn" data-act="form-close">${esc(t('cancel'))}</button><button class="btn primary" id="fb-go">${esc(t('fBulkGo',{n:0}))}</button></div></form>`;
    const upd=()=>{const n=bulkLines().length;$('#fb-go').textContent=t('fBulkGo',{n});$('#fb-go').disabled=!n};
    $('#fb-text').addEventListener('input',upd);upd();$('#fb-text').focus();
    return;
  }
  const f=F.id?S.files.find(x=>x.id===F.id)||{}:Object.assign({cat:F.cat!==undefined?F.cat:defCat},F.pre||{});
  box.innerHTML=`<form class="panel" id="file-form"><h4>${esc(F.id?t('fEditT'):t('fAdd'))}</h4><div class="formgrid">
    <label class="wide">${esc(t('fLoc'))}<span class="locrow"><input class="field mono" id="ff-loc" value="${esc(f.loc||'')}" placeholder="${esc(t('fLocPh'))}"><button type="button" class="btn" data-act="pick-file">${esc(t('fBrowseFile'))}</button><button type="button" class="btn" data-act="pick-dir">${esc(t('fBrowseDir'))}</button></span></label>
    <label>${esc(t('fName'))}<input class="field" id="ff-name" value="${esc(f.name||'')}" placeholder="${esc(t('fNameHint'))}"></label>
    <label>${esc(t('fCat'))}<select class="field" id="ff-cat">${catOptions(f.cat)}</select></label>
    <label>${esc(t('fTags'))}<input class="field" id="ff-tags" value="${esc((f.tags||[]).join(', '))}" placeholder="${esc(t('fTagsHint'))}"></label>
    <label>${esc(t('fNote'))}<input class="field" id="ff-note" value="${esc(f.note||'')}"></label></div>
    <div class="formfoot"><span class="hint">${F.id?'':esc(t('fDropTip'))}</span><button type="button" class="btn" data-act="form-close">${esc(t('cancel'))}</button><button class="btn primary">${esc(t('save'))}</button></div></form>`;
  $(f.loc&&!F.id?'#ff-name':'#ff-loc').focus();
}
const splitTags=s=>[...new Set(String(s||'').split(/[,，、;；]/).map(x=>x.trim().replace(/^#/,'')).filter(Boolean))];
const bulkLines=()=>String(($('#fb-text')||{}).value||'').split(/\r?\n/).map(s=>s.trim().replace(/^"|"$/g,'')).filter(Boolean);
document.addEventListener('submit',async e=>{
  const id=e.target.id;
  if(id==='file-form'){e.preventDefault();
    const loc=$('#ff-loc').value.trim().replace(/^"|"$/g,'');const name=$('#ff-name').value.trim()||baseName(loc);
    if(!name){toast(t('fNeed'));return}
    const body={name,loc,cat:$('#ff-cat').value,tags:splitTags($('#ff-tags').value),note:$('#ff-note').value.trim(),at:Date.now()};
    const F=S.fForm;
    const ok=await W(()=>F.id?S.db.doc('files/'+F.id).update(body):S.db.collection('files').doc().set(body),t('saved'));
    if(ok){S.fForm=null;renderFileForm();checkPaths()}
  }
  if(id==='bulk-form'){e.preventDefault();
    const lines=bulkLines();if(!lines.length)return;
    const cat=$('#fb-cat').value,tags=splitTags($('#fb-tags').value);$('#fb-go').disabled=true;
    let n=0;const ok=await W(async()=>{for(const loc of lines){await S.db.collection('files').doc().set({name:baseName(loc)||loc,loc,cat,tags,note:'',at:Date.now()});n++}});
    if(ok){toast(t('fAdded',{n}));S.fForm=null;renderFileForm();checkPaths()}else if($('#fb-go'))$('#fb-go').disabled=false;
  }
  if(id==='catadd-form'||id==='grpadd-form'){e.preventDefault();
    const nm=$(id==='catadd-form'?'#catadd-name':'#grpadd-name').value.trim();if(!nm)return;
    const list=cats().map(c=>Object.assign({},c));const nid='c'+newId();list.push({id:nid,name:nm});
    if(await W(()=>S.db.doc('config/files').set({cats:list}))){S.confirm=null;if(id==='catadd-form')S.fCat=nid;renderFiles()}
  }
  if(id==='gren-form'){e.preventDefault();
    const gid=e.target.dataset.id,nm=$('#gren-name').value.trim();if(!nm)return;
    const list=cats().map(c=>c.id===gid?{id:c.id,name:nm}:Object.assign({},c));
    if(await W(()=>S.db.doc('config/files').set({cats:list}),t('saved'))){S.confirm=null;renderFiles()}
  }
  if(id==='bom-form'){e.preventDefault();saveBomRow()}
  if(id==='imp-form'){e.preventDefault();doImport()}
  if(id==='ph-form'){e.preventDefault();savePhrase()}
});
$('#f-q').addEventListener('input',e=>{S.fQ=e.target.value.trim();S.rootLimit=100;renderFiles()});
$('#f-sort').value=S.fSort;
$('#f-sort').addEventListener('change',e=>{S.fSort=e.target.value;try{localStorage.setItem('tw-fsort',S.fSort)}catch(err){}renderFiles()});
$('#f-refresh').onclick=()=>refreshAll();
$('#f-add').onclick=()=>{S.fForm={mode:'one'};renderFileForm()};
$('#f-bulk').onclick=()=>{S.fForm={mode:'bulk'};renderFileForm()};

/* ================= BOM ================= */
const SYN={
 code:['物料编码','物料編碼','物料号','物料號','物料代码','物料代碼','料号','料號','编码','編碼','编号','編號','partno','partnumber','pn','materialcode','materialno','itemcode','itemno','code','sku','品番'],
 name:['物料名称','物料名稱','物料描述','名称','名稱','品名','描述','description','desc','materialname','itemname','name','itemdescription'],
 model:['型号规格','型號規格','规格型号','規格型號','型号','型號','规格','規格','model','spec','specification','型番'],
 brand:['品牌','厂家','廠家','厂商','廠商','制造商','製造商','生产厂家','生產廠家','brand','manufacturer','mfr','maker','メーカー'],
 unit:['单位','單位','unit','uom'],
 qty:['数量','數量','采购数量','採購數量','qty','quantity'],
 price:['单价','單價','含税单价','含稅單價','采购单价','採購單價','unitprice','price','単価'],
 amount:['金额','金額','总价','總價','总金额','總金額','小计','小計','amount','total','totalprice','totalamount'],
 currency:['币种','幣種','币别','幣別','货币','貨幣','currency','curr'],
 supplier:['供应商','供應商','供货商','供貨商','supplier','vendor','仕入先'],
 date:['采购日期','採購日期','下单日期','下單日期','订单日期','訂單日期','日期','date','orderdate','podate','purchasedate'],
 po:['采购单号','採購單號','订单号','訂單號','合同号','合同號','pono','ponumber','po','ordernumber','orderno'],
 project:['项目','項目','项目名称','項目名稱','站点','站點','project','site'],
 note:['备注','備註','说明','說明','remark','remarks','note','notes','comment'],
};
const normH=s=>String(s==null?'':s).toLowerCase().replace(/[\s_\-\.\/\\()（）#:：*\[\]【】]/g,'');
const cjk=s=>/[\u3040-\u30ff\u4e00-\u9fff]/.test(s);
function guessField(h){const n=normH(h);if(!n)return '';
  for(const f of FIELDS)if(SYN[f].includes(n))return f;
  let best='',bl=0;for(const f of FIELDS)for(const s of SYN[f]){if((cjk(s)?s.length>=2:s.length>=3)&&n.includes(s)&&s.length>bl){best=f;bl=s.length}}
  return best}
function num(v){if(v==null||v==='')return null;if(typeof v==='number')return isFinite(v)?v:null;const s=String(v).replace(/[,\s¥￥$€£]|元|RMB|CNY|USD|EUR/gi,'');if(s==='')return null;const n=Number(s);return isFinite(n)?n:null}
function dateStr(v){
  if(v==null||v==='')return '';
  if(v instanceof Date&&!isNaN(v))return v.getFullYear()+'-'+String(v.getMonth()+1).padStart(2,'0')+'-'+String(v.getDate()).padStart(2,'0');
  if(typeof v==='number'&&v>20000&&v<80000&&window.XLSX){const d=XLSX.SSF.parse_date_code(v);if(d)return d.y+'-'+String(d.m).padStart(2,'0')+'-'+String(d.d).padStart(2,'0')}
  return String(v).trim();
}
function cellStr(v){if(v==null)return '';if(v instanceof Date)return dateStr(v);return String(v).trim()}
function rowToObj(r,map){const o={};map.forEach((f,i)=>{if(!f)return;const v=r[i];
  if(NUMF.has(f)){const n=num(v);if(n!=null)o[f]=n}else if(f==='date'){const d=dateStr(v);if(d)o[f]=d}else{const s=cellStr(v);if(s)o[f]=s.slice(0,500)}});return o}
const amountOf=r=>r.amount!=null?r.amount:(r.qty!=null&&r.price!=null?Math.round(r.qty*r.price*100)/100:null);
const modelKey=r=>normH(r.model||'')||normH(r.code||'');

function buildBom(){
  const rows=[],bm={};
  S.bomDocs.forEach(d=>{const b=d.batch||d.id;
    if(!bm[b])bm[b]={id:b,name:d.name||'',manual:b==='manual',at:d.at||0,docs:[],n:0};
    const B=bm[b];B.docs.push(d.id);B.at=Math.max(B.at,d.at||0);
    (d.rows||[]).forEach((r,i)=>{rows.push(Object.assign({},r,{_d:d.id,_i:i,_b:b,_k:d.id+':'+i,_s:['code','name','model','brand','supplier','po','project','note'].map(f=>r[f]==null?'':r[f]).join('\n').toLowerCase()}));B.n++})});
  S.rows=rows;S.batches=Object.values(bm).sort((a,b)=>b.at-a.at);
}
const batchName=B=>B?(B.manual?t('bManual'):B.name):'';
function bomFiltered(){
  const ts=terms(S.bQ);
  return S.rows.filter(r=>{
    if(S.bBatch&&r._b!==S.bBatch)return false;
    if(S.bSup&&(r.supplier||'')!==S.bSup)return false;
    if(S.bProj&&(r.project||'')!==S.bProj)return false;
    return ts.every(x=>r._s.includes(x));
  });
}
function bomSort(xs){
  const {k,d}=S.bSort;
  const val=r=>k==='amount'?amountOf(r):r[k];
  return xs.sort((a,b)=>{const x=val(a),y=val(b);if(x==null||x==='')return 1;if(y==null||y==='')return -1;return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),lang,{numeric:true}))*d});
}
// For each model bought more than once at different prices: which purchase was cheapest.
function priceRange(){
  const low={};
  S.rows.forEach(r=>{if(r.price==null)return;const k=modelKey(r);if(!k)return;const kk=k+'|'+(r.currency||'');const L=low[kk]||(low[kk]={min:r.price,max:r.price});if(r.price<L.min)L.min=r.price;if(r.price>L.max)L.max=r.price});
  return r=>{if(r.price==null)return '';const k=modelKey(r),L=k&&low[k+'|'+(r.currency||'')];if(!L||L.max<=L.min)return '';
    if(r.price<=L.min)return ` <span class="pill ok">${esc(t('bLowest'))}</span>`;
    if(L.min<=0)return '';const p=Math.round((r.price/L.min-1)*100);return p>0?` <span class="above" title="${esc(t('bAbove',{p}))}">+${p}%</span>`:''};
}
function renderBom(){
  const bmap=Object.fromEntries(S.batches.map(B=>[B.id,B]));
  if(S.bBatch&&!bmap[S.bBatch])S.bBatch='';
  $('#b-batches').innerHTML=`<div class="catrow"><button class="cat" data-bb="" aria-pressed="${!S.bBatch}"><span class="nm">${esc(t('bAllBatch'))}</span><span class="n">${S.rows.length}</span></button></div>`+
    S.batches.map(B=>{const conf=S.confirm==='batch:'+B.id;return `<div class="catrow"><button class="cat" data-bb="${esc(B.id)}" aria-pressed="${S.bBatch===B.id}" title="${esc(batchName(B))}"><span class="nm">${esc(batchName(B))}<br><span class="mono" style="font-size:11px;color:var(--faint)">${fmtDate(B.at)}</span></span><span class="n">${B.n}</span></button><button class="cat-x" data-act="batch-del" data-id="${esc(B.id)}" title="${esc(t('bDelBatch'))}" aria-label="${esc(t('bDelBatch'))}">×</button></div>${conf?`<div class="panel" style="padding:8px 10px;margin:2px 0 6px;font-size:12.5px">${esc(t('bDelBatchQ',{name:batchName(B),n:B.n}))}<div style="display:flex;gap:6px;margin-top:6px"><button class="btn sm danger" data-act="batch-del-yes" data-id="${esc(B.id)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button></div></div>`:''}`}).join('');
  const uniq=f=>[...new Set(S.rows.map(r=>r[f]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),lang));
  const sups=uniq('supplier'),projs=uniq('project');
  if(S.bSup&&!sups.includes(S.bSup))S.bSup='';if(S.bProj&&!projs.includes(S.bProj))S.bProj='';
  $('#b-sup').innerHTML=`<option value="">${esc(t('bAllSup'))}</option>`+sups.map(s=>`<option ${s===S.bSup?'selected':''}>${esc(s)}</option>`).join('');
  $('#b-proj').innerHTML=`<option value="">${esc(t('bAllProj'))}</option>`+projs.map(s=>`<option ${s===S.bProj?'selected':''}>${esc(s)}</option>`).join('');
  $('#b-sup').hidden=!sups.length;$('#b-proj').hidden=!projs.length;
  const xs=bomFiltered();
  const tot={};xs.forEach(r=>{const a=amountOf(r);if(a!=null){const c=r.currency||'';tot[c]=(tot[c]||0)+a}});
  const totStr=Object.entries(tot).map(([c,v])=>fmtNum(v)+(c?' '+c:'')).join(' · ')||'—';
  const supN=new Set(xs.map(r=>r.supplier).filter(Boolean)).size;
  const modN=new Set(xs.map(modelKey).filter(Boolean)).size;
  $('#b-stats').innerHTML=`<div><div class="k">${esc(t('bRows'))}</div><div class="v">${fmtNum(xs.length,0)}</div></div><div><div class="k">${esc(t('bAmount'))}</div><div class="v" style="font-size:${totStr.length>18?15:19}px">${esc(totStr)}</div></div><div><div class="k">${esc(t('bSup'))}</div><div class="v">${supN}</div></div><div><div class="k">${esc(t('bModels'))}</div><div class="v">${modN}</div></div>`;
  $('#b-stats').hidden=!S.rows.length;$('#b-exp').hidden=!S.rows.length;
  if(!S.rows.length){$('#b-count').textContent='';$('#b-list').innerHTML=emptyBox(t('bEmpty'),`<button class="btn" data-act="b-add">${esc(t('bAddRow'))}</button><button class="btn primary" data-act="b-imp">${esc(t('bImport'))}</button>`)+colsHelp();return}
  bomSort(xs);const lowTag=priceRange();
  const shown=xs.slice(0,S.bLimit);
  $('#b-count').textContent=t('bShown',{n:shown.length,m:xs.length});
  if(!xs.length){$('#b-list').innerHTML=emptyBox(t('bNoMatch'));return}
  const cols=['code','name','model','brand','qty','price','amount','supplier','date','project'];
  const q=S.bQ;
  const th=c=>`<th class="${NUMF.has(c)?'n':''}"><button data-sort="${c}">${esc(t('f_'+c))}${S.bSort.k===c?(S.bSort.d>0?' ↑':' ↓'):''}</button></th>`;
  let html=`<div class="tblwrap"><table><thead><tr>${cols.map(th).join('')}</tr></thead><tbody>`;
  shown.forEach(r=>{const open=S.bOpen===r._k;
    html+=`<tr class="r ${open?'open':''}" data-row="${esc(r._k)}" tabindex="0" aria-expanded="${open}">
      <td class="code">${hl(r.code||'',q)}</td><td class="clip">${hl(r.name||'',q)}</td><td class="clip">${hl(r.model||'',q)}</td><td>${hl(r.brand||'',q)}</td>
      <td class="n">${r.qty!=null?fmtNum(r.qty)+(r.unit?' '+esc(r.unit):''):''}</td><td class="n">${r.price!=null?fmtNum(r.price):''}${r.currency&&r.price!=null?' <span style="color:var(--faint)">'+esc(r.currency)+'</span>':''}${lowTag(r)}</td><td class="n">${amountOf(r)!=null?fmtNum(amountOf(r)):''}</td>
      <td>${hl(r.supplier||'',q)}</td><td class="mono" style="white-space:nowrap;font-size:12.5px">${esc(r.date||'')}</td><td>${hl(r.project||'',q)}</td></tr>`;
    if(open)html+=`<tr class="detail"><td colspan="${cols.length}">${rowDetail(r)}</td></tr>`;
  });
  html+='</tbody></table></div>';
  if(xs.length>shown.length)html+=`<div style="text-align:center;margin-top:10px"><button class="btn" data-act="b-more">${esc(t('more'))}</button></div>`;
  $('#b-list').innerHTML=html;
}
function colsHelp(){return `<details class="cols" style="margin-top:10px"><summary>${esc(t('bCols'))}</summary><div class="dgrid" style="margin-top:8px">${FIELDS.map(f=>`<div><div class="k">${esc(t('f_'+f))}</div><div class="v" style="font-size:12px">${SYN[f].filter(s=>cjk(s)).slice(0,3).concat(SYN[f].filter(s=>!cjk(s)).slice(0,3)).map(esc).join(' / ')}</div></div>`).join('')}</div></details>`}
function rowDetail(r){
  const B=S.batches.find(b=>b.id===r._b);
  const conf=S.confirm==='row:'+r._k;
  let h=`<div class="dgrid">${FIELDS.filter(f=>f!=='amount').map(f=>`<div><div class="k">${esc(t('f_'+f))}</div><div class="v ${NUMF.has(f)||f==='code'||f==='date'?'mono':''}">${r[f]!=null&&r[f]!==''?(NUMF.has(f)?fmtNum(r[f]):esc(r[f])):'—'}</div></div>`).join('')}<div><div class="k">${esc(t('f_amount'))}</div><div class="v mono">${amountOf(r)!=null?fmtNum(amountOf(r)):'—'}</div></div><div><div class="k">${esc(t('bBatches'))}</div><div class="v">${esc(batchName(B))} · <span class="mono">${fmtDate(B&&B.at)}</span></div></div></div>`;
  const key=modelKey(r);
  const same=key?S.rows.filter(x=>modelKey(x)===key):[r];
  h+=`<div class="hist"><div style="font-weight:500;margin-bottom:6px">${esc(t('bHistory'))} <span class="count">${same.length}</span></div>`;
  if(same.length<2)h+=`<div class="count">${esc(t('bOnly'))}</div>`;
  else{const priced=same.filter(x=>x.price!=null);const low=priced.length?Math.min(...priced.map(x=>x.price)):null;
    h+=`<div class="tblwrap" style="border:0"><table><thead><tr><th>${esc(t('f_date'))}</th><th>${esc(t('f_supplier'))}</th><th class="n">${esc(t('f_price'))}</th><th class="n">${esc(t('f_qty'))}</th><th>${esc(t('f_project'))}</th><th>${esc(t('f_po'))}</th></tr></thead><tbody>${same.slice().sort((a,b)=>(a.price??Infinity)-(b.price??Infinity)).map(x=>`<tr class="${x.price!=null&&x.price===low?'low':''}"><td class="mono">${esc(x.date||'')}</td><td>${esc(x.supplier||'')}</td><td class="n">${x.price!=null?fmtNum(x.price):''}${x.currency?' '+esc(x.currency):''}${x.price!=null&&x.price===low?` <span class="pill ok">${esc(t('bLowest'))}</span>`:''}</td><td class="n">${x.qty!=null?fmtNum(x.qty):''}</td><td>${esc(x.project||'')}</td><td class="mono">${esc(x.po||'')}</td></tr>`).join('')}</tbody></table></div>`}
  h+='</div>';
  h+=`<div class="formfoot">${conf?`<button class="btn sm danger" data-act="row-del-yes" data-k="${esc(r._k)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button>`:`${r.model||r.code?`<button class="btn sm" data-act="bom-cmp" data-text="${esc(r.model||r.code)}">${esc(t('bCmp'))}</button>`:''}<button class="btn sm" data-act="row-edit" data-k="${esc(r._k)}">${esc(t('edit'))}</button><button class="btn sm ghost" data-act="row-del" data-k="${esc(r._k)}">${esc(t('del'))}</button>`}</div>`;
  return h;
}
$('#b-q').addEventListener('input',e=>{S.bQ=e.target.value.trim();S.bLimit=200;renderBom()});
$('#b-sup').addEventListener('change',e=>{S.bSup=e.target.value;renderBom()});
$('#b-proj').addEventListener('change',e=>{S.bProj=e.target.value;renderBom()});
$('#b-add').onclick=()=>{S.bPanel={mode:'row'};renderBomPanel()};
$('#b-imp').onclick=()=>$('#b-file').click();
$('#b-exp').onclick=async()=>{
  const xs=bomSort(bomFiltered());if(!xs.length||!window.XLSX)return;
  const aoa=[FIELDS.map(f=>t('f_'+f))].concat(xs.map(r=>FIELDS.map(f=>{const v=f==='amount'?amountOf(r):r[f];return v==null?'':v})));
  const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=FIELDS.map(f=>({wch:f==='name'||f==='model'?30:14}));
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'BOM');
  const d=new Date(),stamp=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  try{const p=await window.api.saveFile('BOM-'+stamp+'.xlsx',new Uint8Array(XLSX.write(wb,{type:'array',bookType:'xlsx'})));if(p)toast(t('dExported',{p}))}
  catch(e){console.error(e);toast(t('saveFail'))}
};
$('#b-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)readFile(f)});

function renderBomPanel(){
  const P=S.bPanel,box=$('#b-panel');
  if(!P){box.innerHTML='';return}
  if(P.mode==='row'){
    const r=P.k?S.rows.find(x=>x._k===P.k)||{}:{};
    box.innerHTML=`<form class="panel" id="bom-form"><h4>${esc(P.k?t('bEditRow'):t('bAddRow'))}</h4><div class="formgrid three">${FIELDS.filter(f=>f!=='amount').map(f=>`<label class="${f==='note'||f==='name'?'wide':''}">${esc(t('f_'+f))}<input class="field ${NUMF.has(f)?'mono':''}" id="bf-${f}" ${NUMF.has(f)?'inputmode="decimal"':''} value="${esc(r[f]!=null?r[f]:'')}" ${f==='date'?'placeholder="2026-11-09"':''}></label>`).join('')}</div>
      <div class="formfoot"><span class="hint"></span><button type="button" class="btn" data-act="panel-close">${esc(t('cancel'))}</button><button class="btn primary">${esc(t('save'))}</button></div></form>`;
    $('#bf-code').focus();return;
  }
  if(P.mode==='parsing'){box.innerHTML=`<div class="panel">${esc(t('bParsing'))}</div>`;return}
  if(P.mode==='imp'){
    const I=S.imp;const mapped=I.map.filter(Boolean).length;
    const data=I.data.slice(0,5).map(r=>rowToObj(r,I.map));
    const pf=FIELDS.filter(f=>I.map.includes(f));
    const valid=I.data.filter(r=>{const o=rowToObj(r,I.map);return o.name||o.model||o.code}).length;
    const okCols=I.map.includes('name')||I.map.includes('model');
    box.innerHTML=`<form class="panel" id="imp-form"><h4>${esc(t('bMapTitle'))} · <span style="font-weight:400">${esc(I.file)}</span></h4>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        ${I.sheets.length>1?`<label style="font-size:12.5px;color:var(--muted)">${esc(t('bSheet'))} <select class="field" id="imp-sheet">${I.sheets.map(s=>`<option ${s===I.sheet?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`:''}
        <span class="count">${esc(t('bMapHint',{n:mapped}))}</span></div>
      <div class="tblwrap"><table class="maptbl"><thead><tr><th>${esc(t('bSrc'))}</th><th>${esc(t('bField'))}</th><th>${esc(t('bExample'))}</th></tr></thead><tbody>
      ${I.head.map((h,i)=>`<tr><td>${esc(h||'—')}</td><td><select class="field" data-map="${i}"><option value="">${esc(t('bSkip'))}</option>${FIELDS.map(f=>`<option value="${f}" ${I.map[i]===f?'selected':''}>${esc(t('f_'+f))}</option>`).join('')}</select></td><td class="clip" style="color:var(--muted)">${esc(cellStr((I.data.find(r=>cellStr(r[i]))||[])[i]).slice(0,60))}</td></tr>`).join('')}
      </tbody></table></div>
      ${pf.length?`<div style="font-weight:500;margin:14px 0 6px">${esc(t('bPreview'))}</div><div class="tblwrap"><table><thead><tr>${pf.map(f=>`<th class="${NUMF.has(f)?'n':''}">${esc(t('f_'+f))}</th>`).join('')}</tr></thead><tbody>${data.map(o=>`<tr>${pf.map(f=>`<td class="${NUMF.has(f)?'n':''}">${o[f]!=null?(NUMF.has(f)?fmtNum(o[f]):esc(o[f])):''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}
      <div class="formfoot"><label style="font-size:12.5px;color:var(--muted);display:flex;gap:6px;align-items:center;margin-right:auto">${esc(t('bBatchName'))}<input class="field" id="imp-name" value="${esc(I.name)}" maxlength="80"></label>
        ${okCols?'':`<span class="pill warn">${esc(t('bNeedCol'))}</span>`}
        <button type="button" class="btn" data-act="panel-close">${esc(t('cancel'))}</button><button class="btn primary" id="imp-go" ${okCols&&valid&&!I.busy?'':'disabled'}>${esc(I.busy?t('bImporting'):t('bGo',{n:valid}))}</button></div></form>`;
  }
}
document.addEventListener('change',e=>{
  if(e.target.dataset.map!=null&&S.imp){const i=+e.target.dataset.map,f=e.target.value;
    if(f)S.imp.map=S.imp.map.map((x,j)=>j!==i&&x===f?'':x);S.imp.map[i]=f;renderBomPanel()}
  if(e.target.id==='imp-sheet'&&S.imp){loadSheet(e.target.value);renderBomPanel()}
});
document.addEventListener('input',e=>{if(e.target.id==='imp-name'&&S.imp)S.imp.name=e.target.value});

async function readFile(file){
  if(!window.XLSX){toast(t('bParseFail'));return}
  S.bPanel={mode:'parsing'};renderBomPanel();
  try{
    const buf=await file.arrayBuffer();let wb;
    if(/\.csv$/i.test(file.name)){
      let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){text=new TextDecoder('gbk').decode(buf)}
      wb=XLSX.read(text.replace(/^\uFEFF/,''),{type:'string'});
    }else wb=XLSX.read(buf,{type:'array'});
    S.imp={file:file.name,wb,sheets:wb.SheetNames,sheet:null,head:[],data:[],map:[],name:file.name.replace(/\.(xlsx|xls|csv)$/i,'')};
    const first=wb.SheetNames.find(n=>{const a=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:''});return a.some(r=>r.some(c=>cellStr(c)))})||wb.SheetNames[0];
    if(!loadSheet(first)){S.bPanel=null;renderBomPanel();toast(t('bNoRows'));return}
    S.bPanel={mode:'imp'};renderBomPanel();
    $('#b-panel').scrollIntoView({block:'start'});
  }catch(err){console.error(err);S.bPanel=null;S.imp=null;renderBomPanel();toast(t('bParseFail'))}
}
function loadSheet(name){
  const I=S.imp;I.sheet=name;
  const aoa=XLSX.utils.sheet_to_json(I.wb.Sheets[name],{header:1,raw:true,defval:''});
  const nonEmpty=aoa.map((r,i)=>[r,i]).filter(([r])=>r.some(c=>cellStr(c)));
  if(!nonEmpty.length){I.head=[];I.data=[];I.map=[];return false}
  let best=nonEmpty[0][1],bs=-1;
  nonEmpty.slice(0,15).forEach(([r,i])=>{const s=r.filter(c=>guessField(c)).length;if(s>bs){bs=s;best=i}});
  const head=aoa[best].map(cellStr);
  const width=Math.max(head.length,...aoa.slice(best+1,best+50).map(r=>r.length));
  while(head.length<width)head.push('');
  const used=new Set();
  I.map=head.map(h=>{const f=guessField(h);if(f&&!used.has(f)){used.add(f);return f}return ''});
  I.head=head;
  const totalRe=/^(合计|合計|总计|總計|小计|小計|total|subtotal|sum)$/i;
  I.data=aoa.slice(best+1).filter(r=>r.some(c=>cellStr(c))&&!r.some(c=>totalRe.test(cellStr(c))));
  return true;
}
async function doImport(){
  const I=S.imp;if(!I||I.busy)return;
  const rows=I.data.map(r=>rowToObj(r,I.map)).filter(o=>o.name||o.model||o.code);
  if(!rows.length)return;
  I.busy=true;renderBomPanel();
  const batch='b'+newId();
  const name=(I.name||I.file).trim().slice(0,80);
  const chunks=[];for(let i=0;i<rows.length;i+=2000)chunks.push(rows.slice(i,i+2000));
  const at=Date.now();
  const ok=await W(async()=>{for(let k=0;k<chunks.length;k++)await S.db.doc('bom/'+batch+'-'+k).set({batch,part:k,name,file:I.file,at,rows:chunks[k]})});
  if(ok){toast(t('bImported',{n:rows.length}));S.imp=null;S.bPanel=null;S.bBatch=batch;renderBomPanel();renderBom()}
  else{I.busy=false;renderBomPanel()}
}
function readBomForm(){const o={};FIELDS.forEach(f=>{const el=$('#bf-'+f);if(!el)return;const v=el.value.trim();if(!v)return;if(NUMF.has(f)){const n=num(v);if(n!=null)o[f]=n}else o[f]=v.slice(0,500)});return o}
async function saveBomRow(){
  const o=readBomForm();
  if(!o.name&&!o.model&&!o.code){toast(t('bNeedCol'));return}
  const P=S.bPanel;let ok;
  if(P.k){const r=S.rows.find(x=>x._k===P.k);const d=r&&S.bomDocs.find(x=>x.id===r._d);if(!d)return;
    const rows=d.rows.map(x=>Object.assign({},x));rows[r._i]=o;ok=await W(()=>S.db.doc('bom/'+d.id).update({rows}),t('saved'));}
  else ok=await W(()=>S.db.doc('bom/m-'+newId()).set({batch:'manual',part:0,name:'',at:Date.now(),rows:[o]}),t('saved'));
  if(ok){S.bPanel=null;renderBomPanel()}
}

/* ================= PHRASES ================= */
function phraseMatches(p){
  if(S.pCat!=='all'&&p.cat!==S.pCat)return false;
  const ts=terms(S.pQ);if(!ts.length)return true;
  const k=Object.values(p.t||{}).concat([p.note||'']).join('\n').toLowerCase();return ts.every(x=>k.includes(x));
}
function renderPhrases(){
  const cnt=c=>S.phrases.filter(p=>c==='all'||p.cat===c).length;
  $('#p-cats').innerHTML=['all',...PCATS].map(c=>`<button class="cat" data-pcat="${c}" aria-pressed="${S.pCat===c}"><span class="nm">${esc(c==='all'?t('all'):t('cat_'+c))}</span><span class="n">${cnt(c)}</span></button>`).join('');
  $('#p-langs').innerHTML=`<span class="lbl">${esc(t('pShow'))}</span>`+LANGS.map(([c,l])=>`<button class="chip" data-plang="${c}" aria-pressed="${S.pShow.has(c)}">${esc(l)}</button>`).join('');
  const order=[lang,...LANGS.map(l=>l[0]).filter(c=>c!==lang)].filter(c=>S.pShow.has(c));
  const xs=S.phrases.filter(phraseMatches).sort((a,b)=>PCATS.indexOf(a.cat)-PCATS.indexOf(b.cat)||(a.at||0)-(b.at||0));
  $('#p-count').textContent=S.phrases.length?t('pCount',{n:xs.length}):'';
  if(!S.phrases.length){$('#p-list').innerHTML=emptyBox(t('pEmpty'),`<button class="btn primary" data-act="p-add">${esc(t('pAdd'))}</button>`);return}
  if(!xs.length){$('#p-list').innerHTML=emptyBox(t('pNoMatch'));return}
  const q=S.pQ;const lab=Object.fromEntries(LANGS);
  $('#p-list').innerHTML='<div class="pgrid">'+xs.map(p=>{const conf=S.confirm==='ph:'+p.id;
    return `<div class="pcard"><div class="ph"><span class="pill plain">${esc(t('cat_'+(PCATS.includes(p.cat)?p.cat:'other')))}</span><span class="sp"></span>
      ${conf?`<button class="btn sm danger" data-act="ph-del-yes" data-id="${esc(p.id)}">${esc(t('confirmDel'))}</button><button class="btn sm" data-act="unconfirm">${esc(t('cancel'))}</button>`:`<button class="btn sm ghost" data-act="ph-edit" data-id="${esc(p.id)}">${esc(t('edit'))}</button><button class="btn sm ghost" data-act="ph-del" data-id="${esc(p.id)}">${esc(t('del'))}</button>`}</div>
      ${order.map((c,i)=>{const v=(p.t||{})[c];return `<div class="pline ${i===0?'first':''} ${v?'':'missing'}" lang="${c}"><span class="l">${esc(lab[c])}</span><span class="tx">${v?hl(v,q):esc(t('pMissing'))}</span>${v?`<button class="cpy" data-act="copy" data-text="${esc(v)}" aria-label="${esc(t('copy'))}">${esc(t('copy'))}</button>`:'<span></span>'}</div>`}).join('')}
      ${p.note?`<div class="pfoot">${esc(p.note)}</div>`:''}</div>`}).join('')+'</div>';
}
function renderPhraseForm(){
  const F=S.pForm,box=$('#p-form');
  if(!F){box.innerHTML='';return}
  const p=F.id?S.phrases.find(x=>x.id===F.id)||{}:{cat:S.pCat!=='all'?S.pCat:'site',t:{}};
  const order=[lang,...LANGS.map(l=>l[0]).filter(c=>c!==lang)];const lab=Object.fromEntries(LANGS);
  box.innerHTML=`<form class="panel" id="ph-form"><h4>${esc(F.id?t('pEditT'):t('pAdd'))}</h4>
    <div class="formgrid"><label>${esc(t('fCat'))}<select class="field" id="pf-cat">${PCATS.map(c=>`<option value="${c}" ${p.cat===c?'selected':''}>${esc(t('cat_'+c))}</option>`).join('')}</select></label><label>${esc(t('fNote'))}<input class="field" id="pf-note" value="${esc(p.note||'')}"></label>
    ${order.map(c=>`<label lang="${c}">${esc(lab[c])}<textarea class="field" rows="2" id="pf-${c}">${esc((p.t||{})[c]||'')}</textarea></label>`).join('')}</div>
    <div class="formfoot"><span class="hint">${esc(t('pHint'))}</span>
      <button type="button" class="btn" data-act="pform-close">${esc(t('cancel'))}</button><button class="btn primary">${esc(t('save'))}</button></div></form>`;
  $('#pf-'+lang).focus();
}
const readPhraseForm=()=>{const o={};LANGS.forEach(([c])=>{const v=$('#pf-'+c).value.trim();if(v)o[c]=v});return o};
async function savePhrase(){
  const tr=readPhraseForm();if(!Object.keys(tr).length){toast(t('pNeedOne'));return}
  const F=S.pForm;const old=F.id?S.phrases.find(x=>x.id===F.id):null;
  const body={cat:$('#pf-cat').value,t:tr,note:$('#pf-note').value.trim(),at:old?old.at||Date.now():Date.now()};
  const ok=await W(()=>F.id?S.db.doc('phrases/'+F.id).set(body):S.db.collection('phrases').doc().set(body),t('saved'));
  if(ok){S.pForm=null;renderPhraseForm()}
}
$('#p-q').addEventListener('input',e=>{S.pQ=e.target.value.trim();renderPhrases()});
$('#p-add').onclick=()=>{S.pForm={};renderPhraseForm()};

/* ================= PRICE COMPARISON ================= */
// Each chosen platform is searched in its own background window; the listings it shows are read,
// the model turns each one into price / store / sales / rating, the filters below apply here,
// and the model picks the best of the cheapest listings that pass.
const PFS=['lcsc','taobao','jd','a1688','pdd'];
const PRESETS={
 claude:{kind:'anthropic',baseURL:'',model:'claude-opus-5-5'},
 deepseek:{kind:'openai',baseURL:'https://api.deepseek.com/v1',model:'deepseek-chat'},
 qwen:{kind:'openai',baseURL:'https://dashscope.aliyuncs.com/compatible-mode/v1',model:'qwen-plus'},
 kimi:{kind:'openai',baseURL:'https://api.moonshot.cn/v1',model:'moonshot-v1-32k'},
 other:{kind:'openai',baseURL:'',model:''},
};
const C={pfs:new Set(PFS),hist:[],run:null,ai:null,setOpen:false,setMsg:null,setBusy:false,showOut:false,
 f:{exact:true,official:false,minRate:'',minSales:'',strict:false,sort:'price',extra:''}};
try{const v=JSON.parse(localStorage.getItem('tw-cpf')||'null');if(Array.isArray(v))C.pfs=new Set(v.filter(x=>PFS.includes(x)))}catch(e){}
try{const v=JSON.parse(localStorage.getItem('tw-cf')||'null');if(v&&typeof v==='object')Object.keys(C.f).forEach(k=>{if(typeof v[k]===typeof C.f[k])C.f[k]=v[k]})}catch(e){}
const saveCF=()=>{try{localStorage.setItem('tw-cf',JSON.stringify(C.f));localStorage.setItem('tw-cpf',JSON.stringify([...C.pfs]))}catch(e){}};
const pfName=p=>t('pf_'+p);
const spin='<span class="spin" aria-hidden="true"></span>';
function errText(r){const c=(r&&r.code)||'net';let s=t('e_'+c);if(['http','net','read'].includes(c)&&r.detail)s+='：'+String(r.detail).replace(/\s+/g,' ').slice(0,140);return s}
const allItems=R=>R?Object.values(R.pf).flatMap(P=>P.items||[]):[];
const busyRun=R=>!!R&&Object.values(R.pf).some(P=>P.st==='load'||P.st==='read');
// Why a listing is left out under the current filters (empty: it passes).
function why(it){const F=C.f,w=[];
  if(it.match==='no')w.push('noMatch');else if(F.exact&&it.match!=='exact')w.push('similar');
  if(it.price==null)w.push('noPrice');
  const mr=parseFloat(F.minRate),ms=parseFloat(F.minSales);
  if(mr>0){if(it.ratingPct==null){if(F.strict)w.push('nodata')}else if(it.ratingPct<mr)w.push('rate')}
  if(ms>0){if(it.sales==null){if(F.strict&&!w.includes('nodata'))w.push('nodata')}else if(it.sales<ms)w.push('sales')}
  if(F.official&&it.shopType!=='official')w.push('official');
  return w}
function sortItems(xs,k){
  const v=k==='sales'?(x=>x.sales):k==='rate'?(x=>x.ratingPct):(x=>x.price);const d=k==='price'?1:-1;
  return xs.slice().sort((a,b)=>{const x=v(a),y=v(b);if(x==null&&y==null)return (a.price??Infinity)-(b.price??Infinity);if(x==null)return 1;if(y==null)return -1;return (x-y)*d||(a.price??Infinity)-(b.price??Infinity)});
}
// The AI's pick while it still passes the filters; otherwise the cheapest listing that does.
function bestOf(R){
  const items=allItems(R),byId=Object.fromEntries(items.map(x=>[x.id,x])),P=R&&R.pick;
  const okAlts=ids=>(ids||[]).map(i=>byId[i]).filter(x=>x&&!why(x).length);
  if(P&&P.best&&byId[P.best]&&!why(byId[P.best]).length)return {it:byId[P.best],ai:true,reason:P.reason,alts:okAlts(P.alts)};
  const ok=sortItems(items.filter(x=>!why(x).length),'price');
  return ok.length?{it:ok[0],ai:false,err:P&&P.err,alts:ok.slice(1,3)}:null;
}
function bomLow(q){const k=normH(q);if(!k)return null;const xs=S.rows.filter(r=>r.price!=null&&modelKey(r)===k);return xs.length?xs.reduce((a,b)=>b.price<a.price?b:a):null}
const money=v=>v==null?'—':'¥'+fmtNum(v,4);

async function startRun(){
  const q=$('#c-q').value.trim(),qty=Math.max(1,Math.round(+$('#c-qty').value||1));
  if(!q){$('#c-q').focus();return}
  if(!C.ai||!C.ai.hasKey||!C.ai.model){C.setOpen=true;renderCmpSet();toast(t('cNoAI'));return}
  const pfs=PFS.filter(p=>C.pfs.has(p));if(!pfs.length){toast(t('cNoPf'));return}
  const R=C.run={id:newId(),q,qty,at:Date.now(),pf:Object.fromEntries(pfs.map(p=>[p,{st:'load',items:[],n:0,err:null}])),pick:null,picking:false};
  C.showOut=false;renderCompare();
  await Promise.all(pfs.map(p=>runPf(R,p,false)));
  await doPick(R);
}
async function runPf(R,p,reuse){
  const P=R.pf[p];Object.assign(P,{st:'load',err:null});if(C.run===R)renderCmpStatus();
  const r=await window.api.shopSearch(p,R.q,{reuse}).catch(e=>({ok:false,code:'read',detail:String(e)}));
  if(!r.ok){P.st=r.code==='login'?'need':r.code==='empty'?'empty':'fail';P.err=P.st==='fail'?r:null;P.items=[];if(C.run===R)renderCompare();return}
  P.st='read';P.n=r.items.length;if(C.run===R)renderCmpStatus();
  const x=await window.api.aiExtract({pf:p,q:R.q,qty:R.qty,cards:r.items}).catch(e=>({ok:false,code:'net',detail:String(e)}));
  if(!x.ok){P.st='aifail';P.err=x;P.items=[];if(C.run===R)renderCompare();return}
  P.st='done';P.items=x.items.map(it=>Object.assign(it,{pf:p}));if(C.run===R)renderCompare();
}
// After a sign-in or check (reuse: read the page as it is) or a plain retry.
async function againPf(p,reuse){const R=C.run;if(!R||!R.pf[p])return;await runPf(R,p,reuse);await doPick(R)}
async function doPick(R){
  if(!R||busyRun(R))return;
  const ok=sortItems(allItems(R).filter(x=>!why(x).length),'price');
  if(!ok.length){R.pick=null;await saveRun(R);if(C.run===R)renderCompare();return}
  R.picking=true;if(C.run===R)renderCmpBest();
  const cands=ok.slice(0,15).map(x=>({id:x.id,pf:x.pf,title:x.title,price:x.price,shop:x.shop,shopType:x.shopType,sales:x.sales,ratingPct:x.ratingPct,reviews:x.reviews,match:x.match,stock:x.stock,note:x.note}));
  const r=await window.api.aiPick({q:R.q,qty:R.qty,lang,extra:C.f.extra,cands}).catch(e=>({ok:false,code:'net',detail:String(e)}));
  R.picking=false;
  R.pick=r.ok?{best:r.best,alts:r.alts,reason:r.reason}:{err:{code:r.code,detail:r.detail}};
  await saveRun(R);if(C.run===R)renderCompare();
}
// Each check is kept (newest 30) so it can be looked at again without searching again.
async function saveRun(R){
  const b=bestOf(R);
  const doc={q:R.q,qty:R.qty,at:R.at,best:b?b.it.price:null,pick:R.pick||null,
    pf:Object.fromEntries(Object.entries(R.pf).map(([p,P])=>[p,{st:busyRun({pf:{p:P}})?'fail':P.st,n:P.n||0,err:P.err||null,items:P.items||[]}]))};
  if(!await W(()=>S.db.doc('compare/'+R.id).set(doc)))return;
  for(const h of C.hist.slice().sort((a,b)=>b.at-a.at).slice(30))await W(()=>S.db.doc('compare/'+h.id).delete());
}

function renderCompare(){renderCmpSide();renderCmpStatus();renderCmpBest();renderCmpList()}
function renderCmpSide(){
  $('#c-pfs').innerHTML=PFS.map(p=>`<div class="catrow"><button class="cat" data-act="c-pf" data-pf="${p}" aria-pressed="${C.pfs.has(p)}"><span class="ck" aria-hidden="true">✓</span><span class="nm">${esc(pfName(p))}</span></button><button class="btn sm ghost" data-act="c-login" data-pf="${p}">${esc(t('cLogin'))}</button></div>`).join('');
  const hs=C.hist.slice().sort((a,b)=>b.at-a.at);
  $('#c-hist').innerHTML=hs.length?hs.map(h=>`<div class="catrow"><button class="cat" data-act="c-hist" data-id="${esc(h.id)}" aria-pressed="${!!C.run&&C.run.id===h.id}" title="${esc(h.q)}"><span class="nm">${esc(h.q)}<br><span class="mono" style="font-size:11px;color:var(--faint)">${fmtDate(h.at)} ${fmtTime(h.at)}</span></span><span class="n">${h.best!=null?esc(money(h.best)):''}</span></button><button class="cat-x" data-act="c-hist-del" data-id="${esc(h.id)}" title="${esc(t('del'))}" aria-label="${esc(t('del'))}">×</button></div>`).join(''):`<div class="ctip">${esc(t('cHistNone'))}</div>`;
}
function renderCmpSet(){
  const box=$('#c-setp');if(!C.setOpen){box.innerHTML='';return}
  const a=C.ai||{},pre=PRESETS[a.preset]?a.preset:(a.kind==='openai'?'other':'claude'),P=PRESETS[pre];
  box.innerHTML=`<div class="panel"><h4>${esc(t('sTitle'))}</h4><div class="formgrid">
    <label>${esc(t('sProv'))}<select class="field" id="cs-pre">${Object.keys(PRESETS).map(k=>`<option value="${k}" ${k===pre?'selected':''}>${esc(t('sp_'+k))}</option>`).join('')}</select></label>
    <label>${esc(t('sModel'))}<input class="field mono" id="cs-model" value="${esc(a.model||P.model)}" autocomplete="off"></label>
    <label class="wide">${esc(t('sBase'))}<input class="field mono" id="cs-base" value="${esc(a.model?a.baseURL:P.baseURL)}" placeholder="${pre==='claude'?esc(t('sBaseClaude')):''}" autocomplete="off"></label>
    <label class="wide">API Key<input class="field mono" id="cs-key" type="password" autocomplete="off" placeholder="${a.hasKey?esc(t('sKeyKeep')):''}"></label>
  </div><div class="formfoot"><span class="hint">${esc(t('sKeyTip'))}</span>${C.setMsg?`<span class="smsg ${C.setMsg.ok?'ok':'bad'}">${esc(C.setMsg.text)}</span>`:''}${C.setBusy?spin:''}
    <button class="btn" data-act="cs-test" ${C.setBusy?'disabled':''}>${esc(t('sTest'))}</button><button class="btn primary" data-act="cs-save" ${C.setBusy?'disabled':''}>${esc(t('save'))}</button><button class="btn ghost" data-act="cs-close">${esc(t('cancel'))}</button></div></div>`;
}
async function saveCmpSet(){
  const pre=$('#cs-pre').value,P=PRESETS[pre]||PRESETS.other;
  try{C.ai=await window.api.aiSet({kind:P.kind,preset:pre,baseURL:$('#cs-base').value.trim(),model:$('#cs-model').value.trim(),key:$('#cs-key').value});return true}
  catch(e){C.setMsg={ok:false,text:t('e_nobase')};renderCmpSet();return false}
}
function renderCmpFilters(){
  const F=C.f;
  $('#c-filters').innerHTML=`<div class="panel filt">
    <label><input type="checkbox" data-cf="exact" ${F.exact?'checked':''}>${esc(t('cExact'))}</label>
    <label><input type="checkbox" data-cf="official" ${F.official?'checked':''}>${esc(t('cOfficial'))}</label>
    <label>${esc(t('cMinRate'))}<input class="field mono" type="number" min="0" max="100" data-cf="minRate" value="${esc(F.minRate)}"></label>
    <label>${esc(t('cMinSales'))}<input class="field mono" type="number" min="0" data-cf="minSales" value="${esc(F.minSales)}"></label>
    <label><input type="checkbox" data-cf="strict" ${F.strict?'checked':''}>${esc(t('cStrict'))}</label>
    <label>${esc(t('cSort'))}<select class="field" data-cf="sort">${[['price','cSortPrice'],['sales','cSortSales'],['rate','cSortRate']].map(([v,k])=>`<option value="${v}" ${F.sort===v?'selected':''}>${esc(t(k))}</option>`).join('')}</select></label>
    <label class="wide">${esc(t('cExtra'))}<input class="field" data-cf="extra" value="${esc(F.extra)}" placeholder="${esc(t('cExtraPh'))}"></label>
  </div>`;
}
const pfBtn=(act,p,label,cls)=>`<button class="btn sm ${cls||''}" data-act="${act}" data-pf="${p}">${esc(label)}</button>`;
function renderCmpStatus(){
  const R=C.run,box=$('#c-status');if(!R){box.innerHTML='';return}
  box.innerHTML=`<div class="cst">${Object.entries(R.pf).map(([p,P])=>{let sx='',cls='',acts='';
    if(P.st==='load')sx=spin+esc(t('st_load'));
    else if(P.st==='read')sx=spin+esc(t('st_read',{n:P.n}));
    else if(P.st==='need'){sx=esc(t('st_need'));cls='warn';acts=pfBtn('c-show',p,t('cShow'))+pfBtn('c-cont',p,t('cGoOn'),'primary')}
    else if(P.st==='empty'){sx=esc(t('st_empty'));acts=pfBtn('c-show',p,t('cShow'),'ghost')+pfBtn('c-retry',p,t('cRetry'))}
    else if(P.st==='fail'||P.st==='aifail'){sx=esc(t(P.st==='aifail'?'st_ai':'st_fail',{e:errText(P.err)}));cls='bad';acts=pfBtn('c-show',p,t('cShow'),'ghost')+pfBtn('c-retry',p,t('cRetry'))}
    else{sx=esc(t('st_done',{n:P.items.length,m:P.items.filter(x=>!why(x).length).length}));cls='ok';acts=pfBtn('c-show',p,t('cShow'),'ghost')}
    return `<div class="cstr" data-cpf="${p}"><span class="pn">${esc(pfName(p))}</span><span class="sx ${cls}">${sx}</span><span class="fact">${acts}</span></div>`}).join('')}</div>`;
}
const metaLine=it=>[it.shop?esc(it.shop)+(it.shopType==='official'?` <span class="pill ok">${esc(t('cOfficialTag'))}</span>`:''):'',
  it.salesText||it.sales!=null?esc(t('cColSales'))+' '+esc(it.salesText||fmtNum(it.sales,0)):'',
  it.ratingPct!=null||it.ratingText?esc(t('cColRate'))+' '+esc(it.ratingPct!=null?fmtNum(it.ratingPct,1)+'%':it.ratingText):'',
  it.stock?esc(it.stock):''].filter(Boolean).map(s=>`<span>${s}</span>`).join('');
function renderCmpBest(){
  const R=C.run,box=$('#c-best');if(!R){box.innerHTML='';return}
  const busy=busyRun(R),b=bestOf(R),low=bomLow(R.q);
  const bom=low?`<div class="alts">${esc(t('cHistBom',{p:fmtNum(low.price,4)+(low.currency?' '+low.currency:''),s:low.supplier||'—',d:low.date||'—'}))}</div>`:'';
  if(!b){box.innerHTML=busy?'':`<div class="cbest none">${esc(t('cNone'))}${bom}</div>`;return}
  const it=b.it;
  const lab=b.ai?`${esc(t('cBest'))} · ${esc(t('cByAI'))}`:esc(t('cByPrice'));
  const why1=R.picking?`<div class="why">${spin}${esc(t('cPicking'))}</div>`:b.ai&&b.reason?`<div class="why">${esc(b.reason)}</div>`:b.err?`<div class="why warn">${esc(t('cPickFail',{e:errText(b.err)}))}</div>`:'';
  const alts=b.alts.length?`<div class="alts">${esc(t('cAlt'))} ${b.alts.map(x=>`<span class="link" data-act="c-open" data-text="${esc(x.url)}">${esc(pfName(x.pf))} · ${esc(money(x.price))}${x.shop?' · '+esc(x.shop):''}</span>`).join('　')}</div>`:'';
  box.innerHTML=`<div class="cbest"><div class="lab">${lab}<span class="pill plain">${esc(pfName(it.pf))}</span>${it.match==='similar'?`<span class="pill warn">${esc(t('w_similar'))}</span>`:''}</div>
    <div class="pr">${esc(money(it.price))}</div>
    <div class="ti">${esc(it.title)}</div><div class="mt">${metaLine(it)}${it.note?`<span>${esc(it.note)}</span>`:''}</div>
    ${why1}<div class="acts"><button class="btn sm primary" data-act="c-open" data-text="${esc(it.url)}">${esc(t('cOpenItem'))}</button><button class="btn sm ghost" data-act="c-copy" data-text="${esc(it.url)}">${esc(t('cCopyLink'))}</button>${!busy&&!R.picking?`<button class="btn sm ghost" data-act="c-repick">${esc(t('cRepick'))}</button>`:''}</div>${alts}${bom}</div>`;
}
function renderCmpList(){
  const R=C.run,box=$('#c-list'),cnt=$('#c-count');
  if(!R){cnt.innerHTML='';box.innerHTML=emptyBox(t('cEmpty'));return}
  const items=allItems(R);
  if(!items.length){cnt.innerHTML='';box.innerHTML=busyRun(R)?'':emptyBox(t('cNoItems'));return}
  const b=bestOf(R),bid=b&&b.it.id,okN=items.filter(x=>!why(x).length).length,outN=items.length-okN;
  cnt.innerHTML=`<span>${esc(t('cCount',{n:items.length,m:okN}))}</span>${outN?`<button class="btn sm ghost" data-act="c-out">${esc(C.showOut?t('cHideOut'):t('cShowOut',{n:outN}))}</button>`:''}<span class="sp"></span><button class="btn sm ghost" data-act="c-exp">${esc(t('bExport'))}</button>`;
  const xs=sortItems(items.filter(x=>C.showOut||!why(x).length),C.f.sort);
  if(!xs.length){box.innerHTML=emptyBox(t('cNone'));return}
  box.innerHTML=`<div class="tblwrap"><table class="ctbl"><thead><tr><th>${esc(t('cPf'))}</th><th>${esc(t('cColTitle'))}</th><th>${esc(t('cColShop'))}</th><th class="n">${esc(t('cColPrice'))}</th><th class="n">${esc(t('cColSales'))}</th><th class="n">${esc(t('cColRate'))}</th><th></th></tr></thead><tbody>${xs.map(it=>{const w=why(it);
    return `<tr class="${w.length?'out':''} ${it.id===bid?'best':''}"><td style="white-space:nowrap">${esc(pfName(it.pf))}</td>
      <td class="ctitle"><span class="link" data-act="c-open" data-text="${esc(it.url)}" title="${esc(it.title)}">${esc(it.title)}</span>${it.note||w.length||it.match==='similar'?`<div class="cnote">${w.map(k=>`<span class="pill warn">${esc(t('w_'+k))}</span>`).join('')}${!w.length&&it.match==='similar'?`<span class="pill plain">${esc(t('w_similar'))}</span>`:''}${it.note?esc(it.note):''}</div>`:''}</td>
      <td>${esc(it.shop||'—')}${it.shopType==='official'?` <span class="pill ok">${esc(t('cOfficialTag'))}</span>`:''}</td>
      <td class="n">${esc(money(it.price))}</td><td class="n">${esc(it.salesText||(it.sales!=null?fmtNum(it.sales,0):'—'))}</td>
      <td class="n" title="${it.reviews!=null?esc(fmtNum(it.reviews,0)):''}">${esc(it.ratingPct!=null?fmtNum(it.ratingPct,1)+'%':(it.ratingText||'—'))}</td>
      <td><button class="btn sm ghost" data-act="c-open" data-text="${esc(it.url)}">${esc(t('fOpen'))}</button></td></tr>`}).join('')}</tbody></table></div>`;
}
async function exportCmp(){
  const R=C.run;if(!R||!window.XLSX)return;
  const xs=sortItems(allItems(R).filter(x=>C.showOut||!why(x).length),C.f.sort);if(!xs.length)return;
  const head=[t('cPf'),t('cColTitle'),t('cColMatch'),t('cColShop'),t('cColPrice'),t('cColSales'),t('cColRate'),t('cExtra'),'URL'];
  const aoa=[head].concat(xs.map(x=>[pfName(x.pf),x.title,x.match==='exact'?'✓':t(x.match==='no'?'w_noMatch':'w_similar'),x.shop||'',x.price??'',x.salesText||(x.sales??''),x.ratingPct!=null?x.ratingPct+'%':(x.ratingText||''),[why(x).map(k=>t('w_'+k)).join('、'),x.note].filter(Boolean).join('；'),x.url]));
  const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[12,50,10,24,10,10,10,24,40].map(w=>({wch:w}));
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Prices');
  const name=(t('tabCmp')+'-'+R.q).replace(/[\\/:*?"<>|]/g,'_').slice(0,60)+'.xlsx';
  try{const p=await window.api.saveFile(name,new Uint8Array(XLSX.write(wb,{type:'array',bookType:'xlsx'})));if(p)toast(t('dExported',{p}))}catch(e){console.error(e);toast(t('saveFail'))}
}
$('#c-go').onclick=()=>startRun();
$('#c-set').onclick=()=>{C.setOpen=!C.setOpen;C.setMsg=null;renderCmpSet()};
['#c-q','#c-qty'].forEach(s=>$(s).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();startRun()}}));
$('#c-filters').addEventListener('input',e=>{const k=e.target.dataset.cf;if(!k)return;C.f[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;saveCF();if(k!=='extra'){renderCmpStatus();renderCmpBest();renderCmpList()}});
$('#c-setp').addEventListener('change',e=>{if(e.target.id!=='cs-pre')return;const P=PRESETS[e.target.value];if(!P)return;$('#cs-model').value=P.model;$('#cs-base').value=P.baseURL;$('#cs-base').placeholder=e.target.value==='claude'?t('sBaseClaude'):''});
async function cmpClick(d){
  switch(d.act){
    case 'c-pf':if(C.pfs.has(d.pf))C.pfs.delete(d.pf);else C.pfs.add(d.pf);saveCF();renderCmpSide();break;
    case 'c-login':window.api.shopLogin(d.pf);break;
    case 'c-show':window.api.shopShow(d.pf,C.run&&C.run.q);break;
    case 'c-cont':againPf(d.pf,true);break;
    case 'c-retry':againPf(d.pf,false);break;
    case 'c-repick':doPick(C.run);break;
    case 'c-open':{const r=await window.api.open(d.text).catch(()=>null);if(!r||!r.ok)toast(t('openFail',{e:(r&&r.reason)||''}));break}
    case 'c-copy':copyText(d.text);break;
    case 'c-out':C.showOut=!C.showOut;renderCmpList();break;
    case 'c-exp':exportCmp();break;
    case 'c-hist':{const h=C.hist.find(x=>x.id===d.id);if(!h)break;
      C.run=JSON.parse(JSON.stringify({id:h.id,q:h.q,qty:h.qty||1,at:h.at,pf:h.pf||{},pick:h.pick||null,picking:false}));
      $('#c-q').value=h.q;$('#c-qty').value=h.qty||1;C.showOut=false;renderCompare();break}
    case 'c-hist-del':if(await W(()=>S.db.doc('compare/'+d.id).delete())&&C.run&&C.run.id===d.id){C.run=null;renderCompare()}break;
    case 'cs-close':C.setOpen=false;C.setMsg=null;renderCmpSet();break;
    case 'cs-save':if(await saveCmpSet()){C.setOpen=false;C.setMsg=null;renderCmpSet();toast(t('saved'))}break;
    case 'cs-test':{if(!await saveCmpSet())break;C.setBusy=true;C.setMsg=null;renderCmpSet();
      const r=await window.api.aiTest().catch(e=>({ok:false,code:'net',detail:String(e)}));
      C.setBusy=false;C.setMsg=r.ok?{ok:true,text:t('sTestOk',{m:r.model})}:{ok:false,text:t('sTestFail',{e:errText(r)})};renderCmpSet();break}
    case 'bom-cmp':location.hash='#compare';$('#c-q').value=d.text;$('#c-q').focus();break;
    default:return false;
  }
  return true;
}

/* ================= clicks ================= */
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act],[data-fcat],[data-tag],[data-bb],[data-sort],[data-row],[data-pcat],[data-plang]');if(!el)return;
  const d=el.dataset;
  if(d.fcat!=null){S.fCat=d.fcat;renderFiles();return}
  if(d.tag!=null){S.fQ=d.tag;$('#f-q').value=d.tag;renderFiles();return}
  if(d.bb!=null){S.bBatch=d.bb;S.bLimit=200;renderBom();return}
  if(d.sort){S.bSort=S.bSort.k===d.sort?{k:d.sort,d:-S.bSort.d}:{k:d.sort,d:NUMF.has(d.sort)||d.sort==='date'?-1:1};renderBom();return}
  if(d.pcat){S.pCat=d.pcat;renderPhrases();return}
  if(d.plang){if(S.pShow.has(d.plang)){if(S.pShow.size>1)S.pShow.delete(d.plang)}else S.pShow.add(d.plang);try{localStorage.setItem('tw-pshow',JSON.stringify([...S.pShow]))}catch(err){}renderPhrases();return}
  if(d.row&&!d.act){S.bOpen=S.bOpen===d.row?null:d.row;S.confirm=null;renderBom();return}
  if(d.act&&await cmpClick(d))return;
  const id=d.id;
  switch(d.act){
    case 'copy':copyText(d.text);break;
    case 'open':openLoc(d.text);break;
    case 'fg-toggle':if(S.fClosed.has(d.key))S.fClosed.delete(d.key);else S.fClosed.add(d.key);saveClosed();renderFiles();break;
    case 'g-add':S.fForm={mode:'one',cat:id};S.fClosed.delete(id||'_none');saveClosed();renderFileForm();$('#f-form').scrollIntoView({block:'nearest'});break;
    case 'g-ren':S.confirm='gren:'+id;renderFiles();break;
    case 'g-del':S.confirm='gdel:'+id;renderFiles();break;
    case 'grp-add':S.confirm='grp-add';renderFiles();break;
    case 'dir-toggle':if(S.dirOpen.has(d.key))S.dirOpen.delete(d.key);else S.dirOpen.add(d.key);renderFiles();break;
    case 'dir-refresh':Object.keys(S.dirCache).forEach(k=>{if(k===d.key||k.startsWith(d.key.replace(/[\\/]+$/,'')+'\\')||k.startsWith(d.key.replace(/[\\/]+$/,'')+'/'))delete S.dirCache[k]});renderFiles();break;
    case 'grp-toggle':if(S.grpClosed.has(d.key))S.grpClosed.delete(d.key);else S.grpClosed.add(d.key);renderFiles();break;
    case 'grp-more':S.grpLimit[d.key]=(S.grpLimit[d.key]||100)+200;renderFiles();break;
    case 'reveal':window.api.reveal(d.text);break;
    case 'pin':S.fForm={mode:'one',pre:{loc:d.text}};renderFileForm();$('#f-form').scrollIntoView({block:'nearest'});break;
    case 'root-pick':{const ps=await window.api.pick({dir:true,from:S.root.path});if(ps&&ps[0]){S.confirm=null;await W(()=>S.db.doc('config/root').set({path:ps[0]}))}break}
    case 'root-refresh':refreshAll();break;
    case 'root-remove':S.confirm='root-rm';renderFiles();break;
    case 'root-remove-yes':if(await W(()=>S.db.doc('config/root').delete())){S.confirm=null;renderFiles()}break;
    case 'root-more':S.rootLimit+=300;renderFiles();break;
    case 'pick-file':case 'pick-dir':{const ps=await window.api.pick({dir:d.act==='pick-dir'});if(!ps||!ps.length||!$('#ff-loc'))break;
      if(ps.length===1||(S.fForm&&S.fForm.id)){$('#ff-loc').value=ps[0];$('#ff-name').focus()}
      else{const cat=$('#ff-cat').value;S.fForm=null;renderFileForm();await addPaths(ps,cat)}break}
    case 'recent-clear':S.recent=[];try{localStorage.removeItem('tw-recent')}catch(err){}renderRecent();break;
    case 'fg-all-close':cats().forEach(c=>S.fClosed.add(c.id));S.fClosed.add('_none');saveClosed();renderFiles();break;
    case 'fg-all-open':S.fClosed=new Set(S.fClosed.has('_root')?['_root']:[]);saveClosed();renderFiles();break;
    case 'unconfirm':S.confirm=null;renderData();break;
    case 'cat-add':S.confirm='cat-add';renderFiles();$('#catadd-name').focus();break;
    case 'cat-del':S.confirm='cat:'+id;renderFiles();break;
    case 'cat-del-yes':{const list=cats().filter(c=>c.id!==id).map(c=>Object.assign({},c));if(await W(()=>S.db.doc('config/files').set({cats:list}),t('deleted'))){S.confirm=null;if(S.fCat===id)S.fCat='all';renderFiles()}break}
    case 'f-add':S.fForm={mode:'one'};renderFileForm();break;
    case 'f-bulk':S.fForm={mode:'bulk'};renderFileForm();break;
    case 'form-close':S.fForm=null;renderFileForm();break;
    case 'file-edit':S.fForm={mode:'one',id};renderFileForm();$('#f-form').scrollIntoView({block:'nearest'});break;
    case 'file-del':S.confirm='file:'+id;renderFiles();break;
    case 'file-del-yes':if(await W(()=>S.db.doc('files/'+id).delete(),t('deleted')))S.confirm=null;renderFiles();break;
    case 'b-add':S.bPanel={mode:'row'};renderBomPanel();break;
    case 'b-imp':$('#b-file').click();break;
    case 'b-more':S.bLimit+=200;renderBom();break;
    case 'panel-close':S.bPanel=null;S.imp=null;renderBomPanel();break;
    case 'batch-del':S.confirm='batch:'+id;renderBom();break;
    case 'batch-del-yes':{const B=S.batches.find(b=>b.id===id);if(!B)break;if(await W(async()=>{for(const did of B.docs)await S.db.doc('bom/'+did).delete()},t('deleted'))){S.confirm=null;if(S.bBatch===id)S.bBatch='';renderBom()}break}
    case 'row-edit':S.bPanel={mode:'row',k:d.k};renderBomPanel();$('#b-panel').scrollIntoView({block:'start'});break;
    case 'row-del':S.confirm='row:'+d.k;renderBom();break;
    case 'row-del-yes':{const r=S.rows.find(x=>x._k===d.k);const doc=r&&S.bomDocs.find(x=>x.id===r._d);if(!doc)break;
      const rows=doc.rows.filter((x,i)=>i!==r._i);
      if(await W(()=>rows.length?S.db.doc('bom/'+doc.id).update({rows}):S.db.doc('bom/'+doc.id).delete(),t('deleted'))){S.confirm=null;S.bOpen=null;renderBom()}break}
    case 'p-add':S.pForm={};renderPhraseForm();break;
    case 'ph-edit':S.pForm={id};renderPhraseForm();$('#p-form').scrollIntoView({block:'nearest'});break;
    case 'ph-del':S.confirm='ph:'+id;renderPhrases();break;
    case 'ph-del-yes':if(await W(()=>S.db.doc('phrases/'+id).delete(),t('deleted')))S.confirm=null;renderPhrases();break;
    case 'pform-close':S.pForm=null;renderPhraseForm();break;
  }
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('tr.r,[role="button"]')){e.preventDefault();e.target.click()}});

// Shortcuts: Ctrl+F search · Ctrl+N new · Ctrl+1/2/3/4 tabs · F5 refresh · Esc cancel
document.addEventListener('keydown',e=>{
  const v=curView(),sq=$({files:'#f-q',bom:'#b-q',compare:'#c-q',phrases:'#p-q'}[v]);
  const inField=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey){
    const k=e.key.toLowerCase();
    if(k==='f'||k==='k'){e.preventDefault();sq.focus();sq.select();return}
    if(k==='n'){e.preventDefault();if(v==='compare'){sq.focus();sq.select()}else $({files:'#f-add',bom:'#b-add',phrases:'#p-add'}[v]).click();return}
    if(/^[1-4]$/.test(k)){e.preventDefault();location.hash='#'+VIEWS[+k-1];return}
    if(k==='r'){e.preventDefault();refreshAll();return}
  }
  if(e.key==='F5'){e.preventDefault();refreshAll();return}
  if(e.key==='/'&&!inField){e.preventDefault();sq.focus();sq.select();return}
  if(e.key==='Escape'){if(S.confirm){S.confirm=null;renderData()}else if(inField&&!e.target.value)e.target.blur()}
});

/* ---- drag: entries between groups, groups to reorder, files in from Explorer ---- */
let drag=null;
const clearMarks=()=>document.querySelectorAll('.dragover,.drop-before,.drop-after').forEach(el=>el.classList.remove('dragover','drop-before','drop-after'));
const elOf=e=>e.target&&e.target.closest?e.target:(e.target&&e.target.parentElement)||document.body;
document.addEventListener('dragstart',e=>{
  const el=e.target&&e.target.closest?e.target:null;if(!el)return;
  if(el.matches('.fgh[data-gid]'))drag={type:'group',id:el.dataset.gid,el:el.closest('.fgrp')};
  else if(el.matches('.frow[data-fid]'))drag={type:'file',id:el.dataset.fid,el};
  else if(el.matches('.titem[data-path]'))drag={type:'path',id:el.dataset.path,el}; // a file in a folder: dropping it on a group registers it there
  else return;
  e.dataTransfer.effectAllowed=drag.type==='path'?'copy':'move';e.dataTransfer.setData('text/plain',drag.id);
  setTimeout(()=>drag&&drag.el.classList.add('dragging'),0);
});
document.addEventListener('dragover',e=>{
  const el=elOf(e);
  if(!drag){ // from outside the app: files and folders from Explorer, links from a browser. Never navigate away.
    e.preventDefault();clearMarks();
    const ty=[...(e.dataTransfer.types||[])],v=curView(),files=ty.includes('Files');
    if(v==='files'&&(files||ty.includes('text/uri-list')||ty.includes('text/plain'))){e.dataTransfer.dropEffect='copy';(el.closest('[data-drop-cat]')||$('#f-list')).classList.add('dragover')}
    else if(v==='bom'&&files){e.dataTransfer.dropEffect='copy';$('#b-list').classList.add('dragover')}
    else e.dataTransfer.dropEffect='none';
    return}
  clearMarks();
  if(drag.type!=='group'){const tg=el.closest('[data-drop-cat]');if(!tg)return;e.preventDefault();tg.classList.add('dragover')}
  else{const tg=el.closest('.fgrp[data-gsec]');if(!tg||tg.dataset.gsec===drag.id)return;e.preventDefault();
    const r=tg.getBoundingClientRect();tg.classList.add(e.clientY<r.top+Math.min(r.height/2,40)?'drop-before':'drop-after')}
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)clearMarks()});
document.addEventListener('drop',async e=>{
  e.preventDefault();
  const el=elOf(e);
  if(!drag){
    clearMarks();const v=curView(),dt=e.dataTransfer;
    if(v==='bom'){const fs=[...(dt.files||[])],f=fs.find(x=>/\.(xlsx|xls|csv)$/i.test(x.name));if(f)readFile(f);else if(fs.length)toast(t('bParseFail'));return}
    if(v!=='files')return;
    const paths=extPaths(dt);if(!paths.length)return;
    const tg=el.closest('[data-drop-cat]');
    await addPaths(paths,tg?tg.dataset.dropCat:(['all','_none','_root'].includes(S.fCat)?'':S.fCat));
    return}
  const d=drag;drag=null;
  if(d.type==='file'){
    const tg=el.closest('[data-drop-cat]');clearMarks();if(!tg)return;
    const f=S.files.find(x=>x.id===d.id);const to=tg.dataset.dropCat;if(!f)return;
    const ids=new Set(cats().map(c=>c.id));const from=ids.has(f.cat)?f.cat:'';if(from===to)return;
    const c=cats().find(x=>x.id===to);
    await W(()=>S.db.doc('files/'+f.id).update({cat:to}),t('gMoved',{name:c?catName(c):t('fUncat')}));
  }else if(d.type==='path'){
    const tg=el.closest('[data-drop-cat]');clearMarks();if(!tg)return;
    await addPaths([d.id],tg.dataset.dropCat);
  }else{
    const tg=el.closest('.fgrp[data-gsec]');const before=tg&&tg.classList.contains('drop-before');clearMarks();if(!tg||tg.dataset.gsec===d.id)return;
    const list=cats().map(c=>Object.assign({},c));const i=list.findIndex(c=>c.id===d.id);if(i<0)return;
    const [moved]=list.splice(i,1);let j=list.findIndex(c=>c.id===tg.dataset.gsec);if(j<0)return;if(!before)j++;list.splice(j,0,moved);
    await W(()=>S.db.doc('config/files').set({cats:list}));
  }
});
document.addEventListener('dragend',()=>{drag=null;clearMarks();document.querySelectorAll('.dragging').forEach(el=>el.classList.remove('dragging'))});

/* ================= start ================= */
async function init(){
  let data=null;
  try{data=await window.api.load()}catch(e){console.error(e);toast(t('saveFail'))}
  const db=localDb(data);S.db=db;S.loading=false;
  db.collection('files').onSnapshot(s=>{S.files=s.docs.map(x=>Object.assign({id:x.id},x.data()));renderFiles()});
  db.doc('config/files').onSnapshot(s=>{const v=s.exists&&s.data();S.cats=v&&Array.isArray(v.cats)?v.cats:null;renderFiles()});
  db.collection('bom').onSnapshot(s=>{S.bomDocs=s.docs.map(x=>Object.assign({id:x.id},x.data()));buildBom();renderBom()});
  db.collection('phrases').onSnapshot(s=>{S.phrases=s.docs.map(x=>Object.assign({id:x.id},x.data()));renderPhrases()});
  db.doc('config/root').onSnapshot(s=>{const v=s.exists&&s.data(),p=v&&typeof v.path==='string'?v.path:'';if(p!==S.root.path){S.root=newRoot(p);S.rootLimit=100;if(p)scanRoot(true)}renderFiles()});
  db.collection('compare').onSnapshot(s=>{C.hist=s.docs.map(x=>Object.assign({id:x.id},x.data()));renderCmpSide()});
  window.api.aiGet().then(a=>{C.ai=a;renderCmpSet()}).catch(e=>console.error(e));
  setTimeout(checkPaths,200);
}
let startView='';try{startView=localStorage.getItem('tw-view')||''}catch(e){}
applyStatic();setView(location.hash.slice(1)||startView);renderAll();init();
// The search bar stays under the top bar while scrolling, however tall the top bar is.
new ResizeObserver(()=>document.documentElement.style.setProperty('--toph',$('.top').offsetHeight+'px')).observe($('.top'));
})();
