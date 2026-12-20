// Keep the topic of the conversation separate from the example currently
// being discussed. "Another one" changes the example, "how?" expands it.
const examples={
 reserve:['ai','予約への返信','たとえば、予約メールから希望日と人数を読み取り、返信の下書きを作れます。','人数が書かれていなければ、そこだけ尋ねます。','「土曜の夜に予約したい」と届いたら、「何時から、何名様ですか」と返信案を作ります。','空席を確認して予約を確定するのは、お店の方です。'],
 clip:['video','紹介動画の制作','スマホで録った商品説明に、写真と字幕を付けて紹介動画を作れます。','たとえば、使い方を話すところで手元を大きく映します。','たとえばバッグの紹介なら、最初に荷物を入れる場面を見せます。','容量を説明する声に合わせて、中身が見える写真を使います。'],
 sales:['coaching','売上についての相談','経営相談なら、問い合わせがあっても注文につながらない理由を代表と探れます。','先月、購入した方と見送った方への案内を比べます。','たとえば、見積もりの後に連絡が途絶える場合です。','金額の内訳や納品時期を伝えたか、実際のやり取りで確認します。'],
 sheet:['web','表計算の自動化','表計算なら、毎日入力する売上を商品ごとに自動で集計できます。','金額が空欄の行だけ、確認用に分けることもできます。','商品名と金額を入力すると、月ごとの売上表に反映する仕組みです。','入力漏れがあれば、元の表の行番号を表示します。'],
 bot:['voice','音声受付の導入','この音声受付をお店のサイトに設置して、営業時間や道順を案内できます。','予約したい方には予約ページを表示できます。','「日曜に行きたい」と聞かれたら、日曜の営業時間と地図を案内します。','臨時休業の確認が必要なら、お店の窓口を表示します。'],
 quote:['ai','見積書の下書き','見積書なら、依頼メールから品名と数量を拾って下書きにできます。','単価や合計は、送る前に担当者が確認します。','たとえば「同じ商品を三つ」と届いたら、数量の欄に三と入れます。','商品名が分からないときは、確認が必要な欄として残します。'],
 classify:['ai','問い合わせの整理','問い合わせを、見積もり、納期の確認、修正依頼に分けられます。','急ぎの返信が必要なものから順に並べます。','「明日までに直せますか」というメールなら、期限のある修正依頼として分けます。','対応できるかは、担当者が予定を見て判断します。'],
 dates:['ai','予約変更への対応','予約変更なら、元の予約日時と新しい希望日を並べて表示できます。','新しい日だけ届いたら、元の日時を尋ねる文を作ります。','「来週に変更したい」と届いたら、今の予約日と来週の候補日を確認します。','お店の方が空き状況を確認するまで、変更は確定しません。'],
 sound:['video','録音からの動画制作','録音から説明の順番を整理して、話題ごとに画面を切り替えられます。','たとえば商品の使い方を話すところで、手元の写真を見せます。','録音で「ここを押します」と言うところに、ボタンを拡大した写真を合わせます。','操作の前後が分かるように、押した後の画面も入れます。'],
 short:['video','動画の切り抜き','長い動画から、質問と答えが一組になった場面を切り出せます。','スマホで見やすいように縦長の画面に整えます。','たとえばセミナーの最後の質問を、動画の冒頭に置きます。','次に講師の答えを入れると、その部分だけで内容が伝わります。'],
 photo:['video','写真を使った動画制作','写真だけなら、完成した商品を最初に見せて、作る過程を順に並べます。','手元を拡大すると、どこに手間をかけているか伝わります。','たとえばパン屋さんなら、焼き上がり、生地をこねる手、窯の順に映します。','最後にもう一度、焼き上がりを見せます。'],
 page:['web','サイトの修正','たとえば、スマホで予約ボタンを探しにくい場合です。','営業時間のすぐ下にボタンを置いて、予約画面に直接進めるようにできます。','予約フォームの途中で迷う方には、入力例と必須項目を先に表示します。','送信後に何が起きるかも、ボタンの近くに書きます。'],
 faq:['voice','音声での問い合わせ対応','たとえば、お客様が「車で行けますか」と尋ねた場合です。','駐車場の有無を声で答えて、地図を表示できます。','駐車場が複数ある場合は、お店に近い順に案内します。','満車かどうかを確認できないときは、お店の連絡先を表示します。'],
 time:['coaching','仕事の優先順位の相談','たとえば、家族との夕食に間に合うように働きたい場合です。','夕方に残る仕事を振り返り、ご自身が判断するものと、任せられるものに分けます。','返信で帰りが遅くなるなら、下書きはAIに任せて、ご自身は確認に集中できます。','空いた時間に何をしたいかも、代表と一緒に考えられます。']
}
const groups={company:['reserve','clip','sales','sheet','bot','quote'],ai:['classify','quote','reserve'],web:['page','sheet'],coaching:['sales','time'],voice:['faq','bot'],video:['clip','sound','short','photo']}
export function followup(state,key,q,protectedIntent){
 if(protectedIntent)return
 const alt=/他の(?:回答|解答|かいとう|答え|例|提案|案|方法|選択肢|仕事|サービス|使い方|やり方)|ほかの(?:回答|答え|例|提案|案|方法|サービス)|別の(?:回答|解答|答え|例|案|方法|提案|角度|サービス|やり方)|違う(?:回答|答え|例|提案|方法)|同じ(?:答|こと|回答)|^(?:それ)?(?:ほか|他)(?:に|は|も|$)|それ以外|違うの|別のも/.test(q)
 const depth=/具体|ぐたいてき|例えば|たとえば|詳し|くわし|実例|事例|例を|例で|深掘|わかりやすく|分かりやすく|どういうこと|もう少し教|どうやってやる|どんな動画に|どんな返信|なんて聞|何て聞/.test(q)
 const broad=/^(?:こちらでは|御社では|それで|で)?(?:何を相談できますか|何ができますか|どんなことができますか|どんな相談ができますか)$/.test(q)
 const repeatBroad=broad&&state.key==='company'&&state.last
 if(!alt&&!depth&&!repeatBroad)return
 const topic=key==='company'&&!broad&&state.key!=='other'&& !/会社の|御社の|全体|チエロの/.test(q)?state.key:key
 const root=topic==='other'?'company':topic
 const d=state.details
 let choices=groups[root]
 if(!choices)return
 if(!alt&&root==='ai'&&/見積書|請求書|議事録|集計/.test(d.task||'')&&!/見積書/.test(d.task))return
 if(!alt&&root==='video'&&/動画/.test(q)&&state.example?.id==='clip')return {root,id:'clip',detail:true,target:'video',label:examples.clip[1],answer:examples.clip.slice(4).join('')}
 if(root==='ai'&&/予約/.test(d.task||q))choices=['reserve','dates','classify']
 if(root==='ai'&&/見積書/.test(d.task||q))choices=['quote','classify']
 if(root==='video'&&(d.noSubs||/字幕なし|字幕は不要/.test(q)))choices=['sound','short','photo']
 else if(root==='video'&&/録音|音声/.test(d.source||q))choices=['sound','short','clip']
 else if(root==='video'&&/写真/.test(d.source||q))choices=['photo','short']
 if(root==='web'&&/集計|エクセル|表計算|転記/.test(state.notes.join('')+q))choices=['sheet','page']
 if(root==='coaching'&&/時間|やりたい|忙しい/.test(state.notes.join('')+q))choices=['time','sales']
 const old=state.example?.root===root?state.example:null
 let i=old?choices.indexOf(old.id):-1
 let detail=!!old&&i>=0&&!old.detail&&!alt&&!repeatBroad
 if(!detail)i=(i+1)%choices.length
 const id=choices[i]
 const [target,label,first,second,how,check]=examples[id]
 return {root,id,detail,target,label,answer:detail?how+check:first+second}
}
