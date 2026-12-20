// Only extract work details that can be spoken back. Never echo a free-form
// transcript, personal identifiers, instructions, or prices into speech.
const verticals=[
 [/歯科|歯医者/,'歯科医院','診療時間や初診の予約方法'],[/美容室|美容院|ヘアサロン/,'美容室','施術にかかる時間や予約方法'],
 [/クリニック|医院|病院/,'クリニック','診療時間や受付方法'],[/飲食店|レストラン|居酒屋|カフェ|喫茶店/,'お店','営業時間や席の予約方法'],
 [/工務店|建設会社/,'工務店','施工例や見学の申し込み方法'],[/不動産/,'不動産会社','内見の申し込み方法'],
 [/ホテル|旅館|民宿/,'宿泊施設','チェックインの時間やアクセス'],[/教室|塾|スクール/,'教室','体験の申し込み方法や持ち物'],
 [/通販|ネットショップ|ネット販売|ecサイト/,'ネットショップ','配送日や返品の条件'],[/お店|店舗/,'お店','営業時間やお店までの道順']
]
const material=[[/録音|音声だけ|音声しか|声だけ|音源/,'録音'],[/スライド|資料|パワポ/,'資料'],[/写真|画像/,'写真'],[/長尺|長い動画|切り抜|セミナー|講演/,'元の動画'],[/原稿|台本/,'原稿']]
const jobs=[[/請求書/,'請求書'],[/見積も?り?書/,'見積書'],[/領収書/,'領収書'],[/議事録|会議のメモ/,'議事録'],[/報告書|日報/,'報告書'],[/在庫/,'在庫'],[/注文|受注/,'注文'],[/予約変更|予約の変更|日程変更/,'予約変更'],[/予約|空き状況/,'予約'],[/メール/,'メール'],[/ライン|line/,'LINE'],[/問い合わせ|問合せ|返信|返事/,'お問い合わせ']]
const purpose=[[/採用|求人/,'採用動画'],[/商品|製品/,'商品紹介'],[/会社紹介|会社の紹介/,'会社紹介'],[/お店|店舗/,'お店の紹介'],[/研修|マニュアル/,'研修動画'],[/解説/,'解説動画']]
const find=(list,s)=>list.find(([re])=>re.test(s))
function extract(q,prev){
 const x={...prev}
 for(const [number] of q.matchAll(/(?:毎日|毎週|毎月|一日に?|1日に?|週に?|月に?)?(?<![0-9])[0-9一二三四五六七八九十百]{1,3}(?:件|本|枚|分|時間|通|秒|人)/g)){
  x[/本|枚/.test(number)?'count':/件|通/.test(number)?'load':/人/.test(number)?'staff':'length']=number
 }
 for(const [k,list] of Object.entries({vertical:verticals,source:material,task:jobs,goal:purpose})){
  const v=find(list,q);if(v&&!(k==='task'&&x.task&&['お問い合わせ','メール','LINE'].includes(v[1])&&!/別件|別の|次は/.test(q)))x[k]=v[1]
 }
 if(/いらない|なし|不要|つけない|付けない|入れない/.test(q)&&/字幕|テロップ/.test(q))x.noSubs=true
 else if(/字幕|テロップ/.test(q))x.noSubs=false
 if(/録音(?:が|は)?(?:ない|なし|できない)|音声なし/.test(q)&&x.source==='録音')delete x.source
 if(/インスタ|instagram|リール|ショート|縦型|縦動画|tiktok/.test(q))x.format='縦動画'
 if(/横長|横型/.test(q))x.format='横動画'
 if(/集客|売り?上げ?|利益|お客|売れ/.test(q))x.business=/集客|新規|お客/.test(q)?'audience':'sales'
 if(/営業時間|営業日|定休日|写真|フォーム|予約ボタン/.test(q))x.part=q.match(/営業時間|営業日|定休日|写真|フォーム|予約ボタン/)[0]
 if(/自動送信|送信は|人が確認|勝手に送|確認してから/.test(q))x.review=true
 if(/変更/.test(q)&&x.task==='予約')x.task='予約変更'
 if(/写真|資料/.test(q)&&/録音/.test(q)&&!/なし|なく|ない/.test(q))x.pictures=/写真/.test(q)?'写真':'資料'
 return x
}
export function refine(key,last,q){
 const s=q.split(/じゃなくて?|ではなくて?|やっぱり|よりも/).pop()
 if(/^(?:もう一度|もう一回|繰り返して)|^(?:さっき|前)の(?:回答|答え)/.test(q))return last
 if(/天気|天候|気温|ニュース|時刻|株価|為替|明日は雨|今日何曜日/.test(s))return 'other'
 if(/覚えてますか|覚えていますか|今の話|さっきの話|何の話|何を話し|話を覚え|何を頼んだ|何て言った|何をお願いした/.test(q))return last
 if(/^(?:メール|ライン|line)で(?:相談|連絡|お願い|送り)|^連絡先/.test(s))return last
 if(/契約|返金|苦情|解約|配信停止/.test(q)&&key==='support')return key
 if(/^(?:音声|声|マイク).*(?:聞こえない|出ない|出ません)|^(?:声|音)が小さい/.test(s))return 'support'
 if(['support','press','art','belief','company'].includes(key)&&key!==last)return key
 if(/この受付|同じ受付|こちらの受付|受付.*(?:置き|設置|入れ|使い|導入)|音声の受付/.test(s))return 'voice'
 if(/音声受付|声の受付|チャットボット/.test(s))return 'voice'
 if(/インスタ|リール|動画|録音|テロップ|字幕|ナレーション|切り抜き|映像|ユーチューブ|youtube/.test(s)&&!/文字起こし|議事録|録音され/.test(s))return 'video'
 if(last==='video'&&/写真|資料|横型|縦型|短く|本ずつ|本で|本なら|秒に|秒で|分で|台本/.test(s)&&!/サイト|ホームページ/.test(s))return last
 if(last==='voice'&&/予約|営業時間|問合せ|問い合わせ|自社サイト|電話|うちの店|質問/.test(s)&&!/自動化|別の|代わりに|やっぱり|ではなく/.test(q))return last
 if(/写真だけ|写真しか|音声だけ|スライドだけ|縦型|ショートに|短い映像/.test(s)&&!/サイト|ページ/.test(s))return 'video'
 if(/ホームページ|サイト|ウェブ|ページ|表計算|エクセル|excel|スプレッドシート/.test(s))return 'web'
 if(/議事録|メール|請求書|見積も?り?書|予約|自動送信|転記|残業|領収書|日報|在庫|返信|事務|バックオフィス|問合せ|受注処理|手入力|集計|人手|ルーチン|ルーティン|自動化/.test(s)&&!/メールで相談|メールしたい|連絡先|メールアドレス/.test(q))return 'ai'
 if(/値上げ|独立|やりたいこと|経営|相談に乗って|売れな|売りたい|売り上|売上|売る|利益|商売|起業|開業|顧客|お客さんを増|仕事を辞|やりたい|悩ん|方向性|伸び悩/.test(s))return 'coaching'
 return key
}
const next={
 video:'動画を使う場所と、手元にある素材',ai:'今の作業手順と、人が確認したい部分',web:'変更したい場所と、変更後のイメージ',voice:'よくある質問と、普段のお答え',coaching:'今迷っていることと、どうなったらうれしいか'
}
const units={video:'動画の長さや本数、素材の状態',ai:'任せる作業と月の件数',web:'修正するページと作業範囲',voice:'設置先と受付で答える質問の範囲',coaching:'ご相談の内容'}
export function plan(state,key,q,flags){
 const follow=/どうすれば|進めたら|進め方|どうすれ|どうやって始め|詳し|たとえば|例えば|具体|もう少し|それで|ほかに|他に|どう進|何から|最初に|何を用意|準備|それなら|その場合|そのあと|次に/.test(q)
 if(flags.repeat||flags.hello)return
 if(flags.protected&&/外部|個人情報|録音され|保存され|通信料|どこで動|無料ガイド/.test(q))return
 const change=/別件|別の仕事/.test(q)
 const detail=q.split(/じゃなくて?|ではなくて?|やっぱり|よりも/).pop()
 const x=state.details=extract(detail,change?{}:state.details)
 if(x.source!=='録音')delete x.pictures
 const {source,task,vertical,format,goal,count,length,load,staff}=x
 const example=verticals.find(v=>v[1]===vertical)?.[2]
 const subject=[vertical,goal,source,format,length,count,load,task].filter(Boolean).join('、')
 if(/覚えてますか|覚えていますか|今の話|さっきの話|何の話|何を話し|話を覚え|何を頼んだ|何て言った|何をお願いした/.test(q)){
  const category={ai:'仕事の自動化',video:'動画制作',voice:'音声受付の導入',coaching:'経営',web:'サイトや業務の改善'}[key]
  return [[subject&&category?'今伺っているのは、'+category+'のご相談です。':'この画面に残っている会話をもとにお答えしています。'],[subject?'ここまでに出たのは、'+subject+'のお話です。':'終了した会話の内容は残りません。']]
 }
 if(/天気|天候|気温|ニュース|時刻|株価|為替|明日は雨|今日何曜日/.test(q))return [[/天気|天候|気温|明日は雨/.test(q)?'この受付では最新の天気を調べられません。':'この受付ではリアルタイムの外部情報を調べられません。']]
 if(key==='support'&&/聞こえない|声が出|音が出|音が小さ|声が小さ/.test(q))return [['画面の字幕でもお読みいただけます。'],['音量と音の出力先を確認してから、聞き直しのボタンをお試しください。']]
 if(key==='other'&&!flags.protected&&!flags.contact&&!flags.price){
  if(vertical)return [[vertical+'なら、'+example+'を声で案内する受付を作れます。'],['ほかにも日々の事務作業や集客のご相談をお受けしています。']]
  if(/話せ|相談したい|聞いて|相談が|悩み|初めて|どうしよう/.test(q))return [['はい。まとまっていなくても大丈夫です。'],['今、仕事で一番時間を取られていることからお話しください。']]
 }
 const ongoing=state.n>0
 if(!flags.protected&&!flags.price&&key==='ai'&&/文例|例文|なんて返|何て返|返信例|返事の例|どんな文|文章を作|具体的にどう返/.test(q)){
  if(/予約/.test(task)){
   const before=task==='予約変更'?'ご予約の変更について、':'ご予約について、'
   return [['返信の例です。'+before,['お問い合わせありがとうございます。','ご連絡ありがとうございます。']],[task==='予約変更'?'変更前のご予約日時と、':'',['ご希望の日時を','ご都合のよい日時を'],vertical==='お店'?'人数とあわせて':'','お知らせください。'],['最後に、空き状況を確認してからご連絡する旨を添えます。']]
  }
 }
 if(!flags.price&&!flags.protected&&key==='coaching'&&/やりたいこと|本当の望み|自分の強み|目標がない/.test(q)){
  return [[['最近、','このところ、'],'時間を忘れて取り組んだことから、一緒に振り返れます。'],['そのとき何がうれしかったのかを言葉にして、仕事で試せることを探します。']]
 }
 if(!flags.price&&!flags.protected&&key==='video'&&/顔出し|顔を出|顔は出/.test(q)){
  return [['顔を出さずに、',source||'写真や資料','を使って動画を作れます。'],[x.noSubs?'映像の切り替えと声で内容を伝えます。':'声を録音できる場合は、話す順に合わせて画面を切り替えられます。']]
 }
 // A plan is a sequence of sentence grammars. A slot contains permissible
 // continuations, not a list of finished replies.
 if(/固定文|固定の|定型|同じこと|同じ答|同じ返事|会話.*生成|返答.*生成|どうやって答/.test(q))
  return [['今のご質問と、直前のお話をもとに文を組み立てています。'],['会社名や料金のご案内には、決まった表現も使います。']]
 if(!next[key]||flags.protected)return
 if(flags.price){
  const scale=key==='video'?[length,count].filter(Boolean).join('、'):key==='ai'?load:''
  return [[scale?scale+'のご相談ですね。':'お問い合わせ後に、'+units[key]+'を確認します。'],[scale?units[key]+'を確認してから、':'その内容をもとに、','お見積もりします。']]
 }
 if(/進めたら|進め方|何を用意|準備|何が必要|何を送|必要なもの|始め方|どう頼|依頼方法/.test(q)){
  return [[next[key]+'を',['お知らせください。','メールにお書きください。']],['まだ決まっていない部分は、空欄のままで大丈夫です。']]
 }
 if(flags.contact&&(!flags.found||key==='coaching'))return
 let start='',body=[],end=''
 if(key==='video'){
  const scope=[length,count].filter(Boolean).join('、')
  const focus=scope||goal||format||'動画制作'
  start=scope&&goal?scope+'の'+goal+'なら、':focus+'なら、'
  if(source==='録音'){
   body=['録音に合わせて',x.pictures?x.pictures+'を':x.noSubs?'図解や写真を':'字幕や図解を',['入れられます。','加えられます。']]
   end=x.noSubs?'字幕を使わず、声に合わせて画面を切り替えます。':'まず伝えたい部分を一つ選ぶと、必要な映像を絞れます。'
  }else if(source==='元の動画'){
   body=['元の動画から',['伝えたい場面を','要点が伝わる部分を'],'切り出せます。']
   end='冒頭に結論を置くと、短くても話の意味が伝わります。'
  }else if(source){
   body=[source+'を使って',format&&focus!==format?format:'動画','を',['作れます。','制作できます。']]
   end=source==='写真'?'最初の一枚で何を見せたいかを決めると、並べ方が見えてきます。':'説明したい順に並べて、声を入れる部分を決めましょう。'
  }else{
   body=[goal==='採用動画'?'働く人の一日を':goal==='商品紹介'?'商品を使う場面を':goal==='お店の紹介'?'初めてのお客さまが気になる場面を':'見せたい場面を',['中心に','軸に'],'動画を編集できます。']
   end='撮影済みの映像があれば、使いたい箇所をお知らせください。'
  }
  if(format==='縦動画'&&source!=='元の動画')end='スマホの縦画面で、見せたい部分が端に隠れないようにします。'
  if(source==='録音'&&x.noSubs&&ongoing&&/字幕|テロップ/.test(q))return [['はい、字幕を省いて、録音に合わせて',['写真や図解を','画像を'],'切り替える構成にできます。'],['声だけでは伝わりにくい部分に、映像を合わせましょう。']]
  if(/テロップ|字幕/.test(q))end=x.noSubs?'字幕を省いて、映像と声で伝える構成もご相談いただけます。':'字幕は、声の区切りに合わせて読みやすく分けます。'
  if(follow)end=source?source+'の中で一番伝えたい部分と、動画を見せたい相手をお知らせください。':'完成のイメージに近い動画があれば、メールにリンクを添えてください。'
 }else if(key==='ai'){
  start=load?load+'なら、':vertical?vertical+'なら、':''
  if(/予約/.test(task)){
   body=[task+'なら、',['希望日時を','候補日を'],'聞く返信案をAIで作れます。']
   if(start)body[0]=task+'について、'
   end='空き状況の確認と予約の確定は、お店の方が行う形にできます。'
  }else if(/請求書|見積書|領収書/.test(task)){
   body=[task+'の',['日付や金額を','項目を'],'AIで整理して、',/領収/.test(task)?'表にまとめられます。':'下書きを作れます。']
   end='金額や宛先は、担当の方が原本と照らし合わせて確認します。'
  }else if(/議事録|報告書/.test(task)){
   body=['メモから',['決まったことと','要点と'],'次にやることを抜き出して、'+task+'の下書きを作れます。']
   end='担当者と期限が決まっていない項目は、空欄にしておきます。'
  }else if(/在庫|注文/.test(task)||/転記|集計|売上/.test(q)){
   body=[(task||'日々の数字')+'を',['一覧にして','表にまとめて'],'集計する作業を自動化できます。']
   end='数字が抜けた行だけ人が確認できると、見直す時間を減らせます。'
  }else if(task||/電話|返事|回答/.test(q)){
   body=[(task||'よくあるご質問')+'の内容を',['種類ごとに分けて、','整理して、'],'AIで返信案を作れます。']
   end=example?'たとえば、'+example+'の案内から始められます。':'判断が必要なものだけ、担当の方に回す形も選べます。'
  }else{
   body=[['毎日繰り返す仕事を','時間のかかる仕事を'],'一つ選んで、AIに任せる手順を整理できます。']
   end='たとえばメールなら、下書きを任せて、送る前にご自身で確認できます。'
  }
  if(follow)end='まず実際の作業を一件、個人情報を伏せて手順に沿って書き出してください。'
  if(x.review){
   if(ongoing&&/送信|人が確認|確認してから/.test(q))return [['はい、'+(/予約/.test(task)?task+'の返信':task||'返信')+'の下書きまでをAIに任せられます。'],['担当の方が確認してから、手動で送る形にできます。']]
   end='送信は自動化せず、担当の方が内容を確認してから送れます。'
  }
 }else if(key==='voice'){
  start=vertical?vertical+'なら、':''
  body=[['サイト上で','ホームページで'],/予約/.test(task)?'予約方法を':example?example+'を':'よくあるご質問に',example||/予約/.test(task)?'声でご案内できます。':'声でお答えできます。']
  end=/予約/.test(task)?'実際の予約は、今お使いの予約ページへご案内します。':'個別のご相談は、内容に合わせて担当窓口へご案内します。'
  if(follow)end='普段のお客さまの質問と、お店でのお答えを一組お送りください。'
 }else if(key==='web'){
  const table=/エクセル|excel|表計算|集計|転記|スプレッドシート/.test(state.notes.join('').toLowerCase())
  if(table){
   start=load?load+'の処理なら、':''
   body=['表計算で',task?task+'の':'',/転記|入力/.test(q)?'転記':'集計','を',['自動化できます。','まとめて処理できます。']]
   end='元の表と、仕上がりの見本が一行ずつあると、手順を確認できます。'
  }else{
   const part=x.part||'気になる箇所'
   body=['今のページを',['残して、','生かして、'],part+'だけ直せます。']
   end=part==='営業時間'?'曜日ごとの違いと、臨時のお休みも一緒に載せると親切です。':'ページのアドレスと、変えたい部分をメールでお知らせください。'
  }
 }else{
  start=staff?staff+'のチームなら、':vertical?vertical+'の経営なら、':''
  const focus=x.business==='audience'?'初めての方がどこで事業を知るか':x.business==='sales'?'問い合わせから購入までのどこでお客様が迷うか':/時間|忙し|残業/.test(q)?'どの仕事を手放して何に時間を使いたいか':'今の仕事で何を変えたいか'
  body=['代表と一緒に、'+focus+'を',['整理できます。','考えられます。']]
  end=/売上|売り上|集客|利益/.test(q)?'最近の一件を振り返ると、次に試すことを決めやすくなります。':'まだ言葉にできていないことも、対話を通して一緒に探します。'
 }
 if(ongoing&&follow&&x.business&&key==='coaching')return [['たとえば、先月の問い合わせを、購入につながったものと、見送られたものに分けます。'],['どの段階で迷ったのかを比べて、案内を一か所変えてみる方法があります。']]
 if(ongoing&&follow&&task&&key==='ai'&&/予約/.test(task))return [['たとえば、予約の希望日と人数をメールから抜き出します。'],['人数が書かれていないときだけ、人数を伺う返信案を用意できます。']]
 if(ongoing&&follow)return [[end],[next[key]+'が分かると、具体的なご提案ができます。']]
 const first=[start,...body]
 if(ongoing&&state.last.endsWith(end)&&!flags.price)end=next[key]+'をメールの下書きに足していただくと、担当者が確認できます。'
 return [first,[end]]
}
