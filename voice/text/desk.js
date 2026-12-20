import {followup} from './examples.js?v=1220talk'
import {refine,plan} from './consult.js?v=1220talk'
/* CHIERO 受付の会話データ。更新時は各リンク先の本文と突合する。 */
export const desks={
 belief:['チエロの考え方','/#about','代表の想いを読む','チエロが大切にしているのは、あなたの大切な人の幸せは、あなたの幸せからできている、という考えです。','費用はお問い合わせの後にお見積もりします。'],
 voice:['音声受付の導入','/voice/business/','この受付の導入について','お店や会社のホームページに、よくある質問に声で答え、担当窓口へ案内する受付を作れます。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 ai:['AI社員の導入','/skills/#setup','AI社員の導入内容を見る','問い合わせの返信案や集計など、仕事の手順を整理して、AIに任せる部分を決められます。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 video:['動画制作・編集','/video-edit/#apply','動画制作の相談フォームへ','録音や資料から解説動画を作ったり、撮影した動画の編集をお手伝いしたりできます。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 web:['ホームページ・業務システム','/#first-project','制作と改修の相談を見る','今あるサイトの一ページの修正や、表計算で繰り返している処理から相談できます。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 coaching:['経営・コーチング','/contact/#business-contact','代表への相談窓口を見る','代表のチエロが、事業の悩みやご自身が大切にしたいことを伺い、一緒に次の一歩を考えます。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 press:['取材・出演','/contact/#press-contact','取材・出演の窓口へ','取材や出演は、広報窓口で受け付けています。','企画と時期を伺い、広報が条件を確認します。'],
 art:['作品・展示・協業','/contact/#art-contact','作品の利用相談へ','数式で描く作品、とこよの展示や、作品の利用についてご相談いただけます。','展示の場所や使い方に応じて、担当者が条件を確認します。'],
 support:['利用中のサービス','/contact/#other-contact','お問い合わせ窓口へ','すでにご利用中のサービスについては、担当者が確認します。この場で変更や返金の処理はできません。','契約やお支払いについては担当者が確認します。'],
 company:['会社と代表','/about/','会社情報を見る','株式会社CHIEROは、AIの導入や動画制作、経営のご相談をお受けしています。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
 other:['総合お問い合わせ','/contact/#other-contact','総合窓口を見る','ご相談を伺い、チエロの担当窓口をご案内します。','料金は、お問い合わせの後に、ご希望を伺ってお見積もりします。'],
};
const rules=[
 ['support',/配信停止|解約|返金|苦情|キャンセルしたい|取り消したい|取り消し|取消し|届かない|動かない|請求された|支払った|ログインできない|不具合/],
 ['belief',/理念|りねん|考え方|大切にして|大事にして|信念|しあわせ|幸せ|親孝行|お母さ|お母さま|お母さん|人生のテーマ|なぜ.*(チエロ|始め|作った)|創業の|存在意義|生き方|哲学|何のため/],
 ['press',/取材|テレビ局|新聞社|番組.*出演|出演依頼|インタビューしたい|報道関係/],
 ['art',/常世|とこよ|トコヨ|作品の利用|展示|美術|上映|アート|くらげ|クラゲ/],
 ['voice',/受付|受け付け|うけつけ|受付嬢|受付係|音声(?:受付|案内|チャット|対話|会話|ボット|ガイド|エージェント)|チャットボット|リアルタイム|この(?:仕組み|機能|会話|サービス|ボット)|声で(?:案内|話せ|対応|答)|しゃべる|喋る|通話|マイク/],
 ['video',/動画|映像|どうが|ドウガ|編集|へんしゅう|ユーチューブ|ユウチュウブ|youtube|字幕|テロップ|リール|ショート|撮影|ナレーション/],
 ['web',/ホームページ|サイト|サイト制作|ウェブ|web|hp|システム|アプリ開発|エクセル|excel|表計算|プログラム|修正|リニューアル|スプレッドシート/],
 ['coaching',/経営|コーチング|コンサル|顧問|人生|売り?上げ?|将来|自分の強み|家族との時間|独立|起業|事業の|代表に|チエロさん|ちえろさん|本当の望み|言語化|やりたいこと|集客/],
 ['ai',/予約|自動化|効率化|エーアイ|えーあい|人工知能|ai|書類|伝票|見積書|請求書|忙し|時間がな|手が足り|手作業|残業|手が回ら|時間を減ら|毎日同じ|人手不足|返信|問い合わせが|問い合わせの|問い合わせ対応|問合せ対応|返事|集計|チャットジーピーティー|事務作業|手間|毎日.*メール/],
 ['company',/どういう会社|どのような会社|会社の紹介|会社紹介|会社を紹介|会社の概要|どんな事業|何をやってる会社|なんの会社|何の会社|どんな会社|どんな相談|何が相談|何を相談|何について相談|相談できること|相談メニュー|会社概要|会社情報|代表者|何者|実績|どんな仕事|何ができ|何をして|何をやって|何が得意|強み|どんなこと|どんなサービス|会社について/]
];
export function fresh(){return {key:'other',notes:[],n:0,history:[],last:'',details:{}}}
export function turn(state,input,name,generate,emit){
 const say=input.trim().normalize('NFKC').slice(0,220);
 const q=say.toLowerCase().replace(/[・、。!？? \s]/g,'');
 const last=state.key;
 const found=rules.find(([,re])=>re.test(q.split(/じゃなく|ではなく|やっぱり|ではない|よりも/).pop()))?.[0];
 let key=found||last;
 if(/^(株式会社)?(チエロ|ちえろ|chiero)(って|とは|について)(何|なに|教えて|おしえて|聞きたい|知りたい|紹介して|どんなところ|どんな所|なんですか|何ですか)?$/.test(q))key='company';
 if(/誰が|何人|会社の特色|どんなことをして|事業内容/.test(q)&&!found)key='company';
 if(/(問い合わせ|問合せ|予約)が多|何回も同じ|何度も同じ/.test(q)&&!found)key='ai';
 if(/なぜ|どうして|理由|必要/.test(q)&&/コーチング/.test(q))key='coaching';
 if(/何を?する会社|何の会社|どんな会社|どんなサービス|サービス内容|強み|実績|再生数|フォロワー/.test(q)&&!/(動画|コーチング|受付の|ai社員の)/.test(q))key='company';
 if(/音声受付|音声の受付|リアルタイム.*受付/.test(q)&&!/解約|返金|苦情|取材/.test(q))key='voice';
 if(/(何ができ|何をして|社内|活用|実際|使って|どうやって)/.test(q)&&/エーアイ|人工知能|ai/.test(q)&&!/(動画|ホームページ|受付|コーチング)/.test(q))key='ai';
 if(/(いくら|費用|料金|見積)/.test(q)&&!found&&last==='belief')key='other';
 if(/問い合わせ|メール/.test(q)&&/返信|返事|対応|自動|多く|大変/.test(q)&&!/(音声|受付|チャットボット)/.test(q))key='ai';
 if(/(エーアイ|ai|人工知能).*(何ができ|どう使|活用|使って)/.test(q)&&!/(動画|サイト|受付)/.test(q))key='ai';
 if(/(この|同じ|こういう).*(受付|仕組み|サービス|会話)/.test(q)&&!/理念|個人情報/.test(q))key='voice';
 if(/(コーチング|経営相談).*(なぜ|どうして|理由|必要)|(なぜ|どうして).*コーチング/.test(q))key='coaching';
 if(/(エーアイ社員|ai社員).*(なぜ|理由)|なぜ.*(エーアイ社員|ai社員)/.test(q))key='belief';
 if(/取材|インタビューしたい|出演依頼/.test(q))key='press';
 if(rules[0][1].test(q))key='support';
 if(/^(line|ライン|メール|担当者|相談先|リンク|url|窓口|アドレス)(で|に|を|から|教|が|希望|$)/.test(q)&&!found)key=last;
 if(/修正(したい|です|を)|直したい/.test(q)&&last==='video'&&!/hp|サイト|ホームページ/.test(q))key='video';
 if(/^(line|ライン)(で|に|の|を)/.test(q)&&!found)key=last;
 if(/^(?:ここで|御社で|こちらで|チエロで|ちえろで|chieroで)?(?:は)?(?:何を|何が|何の|どんな(?:ことを|内容を|悩みを|ことが|内容が|ことの)?|どういう(?:ことを|内容を)?|何について)(?:ご)?相談(?:することが|することは|が|を|は|って|をすることが)?(?:でき|出来|可能|できます|したら|しても|していい|に乗|にの)/.test(q))key='company';
 key=refine(key,last,q)
 if(key!=='support'&&/(何を|何が|どんな)(ことが|ことを)?相談/.test(q)&&!/(動画|編集|経営|導入)/.test(q))key='company'
 if(/どんな話をして|覚えてますか|覚えていますか/.test(q))key=last
 if(/(担当者|相談先|窓口)のメール|メールアドレス/.test(q)&&!found)key=last
 const everyday=/集中でき|集中したい|気が散|作業に集中|後回し|先延ばし|仕事に追われ|優先順位|何から手を|時間が足り|時間が取れ|忙しくて|忙しすぎ|予定が多|予定がいっぱい|仕事が多|やることが多|片付か|片づか|仕事が終わら|時間の使い方|仕事と家族|家族との時間|仕事と育児|子育てと仕事|仕事と子育て|アイデアが出|頭の中|気分転換/.test(q)&&!/(費用|いくら|契約|期限|返金|金額|請求|予約|見積|動画|ホームページ|返信|自動化|メール|相談先|会社|役所|病気|薬|投資|損失|税金|借金|死|自殺|暴力|病院)/.test(q)
 if(everyday&&['other','coaching','ai','company'].includes(key))key='coaching'
 const prev=state.example
 const carry=prev&&!/具体|もっと|それ以外|別件|やっぱり|他の|違う|ほかの/.test(q)&&(!found||key==='company')&&/^(それ|その|これ|今の|どうやって|お願い|依頼|いくら|料金|費用|メール|相談先|見積|準備|何を用意)/.test(q)
 if(carry)key=prev.target
 const extra=followup(state,key,q,/いくら|料金|費用|金額|値段|価格|納期|期限|取材|返金|担当者|契約|送信|無料|ガイド|見積も?り?(?!書)|個人情報|実績|何日|何時|代表者|名前|なぜ|どうして|文例|例文|何て返|予約の変更|依頼したい|ログイン/.test(q))
 if(extra)key=extra.root
 const db=desks[key],contact=/見積(?!も?り?書)|みつもり(?!しょ)|連絡先|メールで|メールしたい|窓口|依頼したい|お願いしたい|申し込|申込|問い合わせたい|人と話|担当者|相談先|ラインで|lineで|リンク|url/.test(q);
 const price=/いくら|値段|料金|価格|費用|金額|有償|予算|コスト|無料|有料|何円/.test(q);
 if(key!==last){state.key=key;state.notes=[];state.n=0;state.history=[];state.details=state.details.vertical&&!/別件|やっぱり|別の会社|話を変/.test(q)?{vertical:state.details.vertical}:{}}
 const hello=/^(もしもし|ありがとう(ございます)?|こんにちは|おはよう(ございます)?|こんばんは|はじめまして|聞こえますか|はい|よろしく(お願いします)?)$/.test(q);
 const repeat=/^(?:(?:すみません|ごめん|今のを|さっきのを)?(?:もう一度|もう一回|繰り返して))(?:お願いします|聞かせて|言って|教えて|再生して|ください|いいですか|お願いできますか)*$/.test(q);
 const guide=/無料ガイド|ガイドが|文例集|手引き/.test(q)||(/資料(を|が|ください|希望)/.test(q)&&key!=='video'&&!/動画|編集|作り|作成/.test(q));
 const action=/^(メール|ライン|line|見積も?り?|料金|価格|いくら|相談先|リンク|url|連絡先|窓口|担当者|問い合わせたい|お願い|はい、|教えて|お願いします)/.test(q)&&!found;
 if(carry&&!extra&&!state.notes.includes(prev.label))state.notes.push(prev.label)
 if(!hello&&!repeat&&!action&&!guide&&!extra&&state.notes.at(-1)!==say)state.notes.push(say);
 if(extra)state.example=extra
 else if(!hello&&!repeat&&!action&&!price)state.example=null
 state.notes=state.notes.slice(-3);
 const point=state.notes.join(' ');
 const topic=key==='ai'&&/予約|空き/.test(point)?'reserve':key==='belief'?'coaching':['voice','web','coaching','video','ai'].includes(key)?key:'ai';
 let options;
 if(extra)options=[extra.answer];
 else if(repeat&&state.last)options=[state.last];
 else if(hello)options=[q.startsWith('ありがとう')?'こちらこそ、ありがとうございます。':'はい、チエロの'+name+'です。ひと言で大丈夫ですよ。'];
 else if(/あなたの名前|お名前|誰ですか|誰と話/.test(q))options=['CHIEROのAI受付、'+name+'です。'];
 else if(/外部に|録音され|保存され|通信料|どこで動|個人情報は/.test(q))options=['文字の相談はこの端末で処理します。音声通話は同意をいただいた後に音声をOpenAIへ送ります。資料の申し込みにも、会話の内容は送りません。'];
 else if(guide&&!['support','press','art'].includes(key))options=['無料ガイドを選べるようにしました。メールアドレスだけで受け取れます。'];
 else if(price&&/この(通話|体験|会話)|話すだけ|ためす|試す/.test(q))options=['この通話は無料です。ご自身のサイトへの設置は、内容に合わせてお見積もりします。'];
 else if(price)options=[db[4]];
 else if(/何日|納期|いつ届|いつまで|明日まで/.test(q))options=['納期は担当者が内容を確認してお返事します。ご希望をメールの下書きに入れました。'];
 else if(key==='support')options=[db[3]];
 else if(key==='press'||key==='art')options=[db[3]+' ご相談の下書きも用意しました。'];
 else if(/line|ラインで/.test(q)&&contact)options=['公式ラインを開けます。下書きをコピーすると、説明し直さずに送れます。'];
 else if(contact&&(!found||key==='coaching')&&key!=='support')options=['相談先とメールの下書きをご用意しました。内容を確かめて、そのままお送りいただけます。'];
 else if(key==='belief'&&/母|親孝行|きっかけ|創業/.test(q))options=['代表が亡くなったお母さまから、あなたが幸せなら私も幸せ、と言われたことが原点です。自分が幸せでいることが親孝行になると気づいたそうです。'];
 else if(key==='belief'&&/社員/.test(q))options=['仕事を任せながら収入を得て、大切な人や自分のために時間を使えるようにしたい。そう考えて、まず自社で試しています。'];
 else if(key==='belief')options=[db[3]+' だから、仕事を任せて空いた時間をどう使いたいかも大切にしています。'];
 else if(key==='coaching'&&/なぜ|どうして|必要|理由/.test(q))options=['仕事を任せて時間ができても、また予定を詰め込んでしまうことがあります。だから、何をしたいのかを対話で確かめます。'];
 else if(key==='coaching'&&/売り?上げ?|集客/.test(q))options=['代表と一緒に、どこでお客様が迷うのかを整理できます。経営相談の窓口をご案内します。'];
 else if(key==='company'&&/実績|再生数|フォロワー/.test(q))options=['CHIEROのSNSは、累計で十億回以上再生されています。集計の範囲は公式トップの実績欄にあります。'];
 else if(/使いこな|社内|自社で|自分たちで|実際.*(エーアイ|ai)|どんなふうに|どのように.*使|活用事例/.test(q)&&['company','other','ai'].includes(key))options=['CHIEROでは、動画の字幕をつけるAIと、字幕が出るタイミングを確かめるAIが別々に働いています。'];
 else if(key==='company')options=[db[3]];
 else if(key==='voice'&&/仕組みを教|動いて|どうやって|できてる/.test(q))options=['音声受付では、同意をいただいた後に音声をOpenAIへ送り、AIが声と字幕でお答えします。'];
 else if(key==='voice'&&/電話/.test(q))options=['こちらはホームページで使う音声受付です。電話回線への対応は、担当者が確認します。'];
 else if(key==='other')options=['今のお話について、担当者が対応できるか確認します。相談内容をメールの下書きに入れました。'];
 else options=[db[3]];
 const done=!hello||state.notes.length>0;
 const history=[...state.history,{role:'user',content:say.slice(0,75)}].slice(-3);
 const protect=hello||repeat||guide||/何日|納期|いつ届|いつまでに|明日まで|いつまで|あなたの名前|お名前|誰ですか|誰と話|外部に|録音され|保存され|通信料|どこで動|個人情報は|ラインで|lineで|この(通話|体験|会話)|話すだけ|ためす|試す/.test(q)
  ||(key==='coaching'&&/なぜ|どうして|必要|理由/.test(q))||(key==='voice'&&/仕組みを教|動いて|どうやって|できてる|電話/.test(q))
  ||(key==='ai'&&/使いこな|社内|自社で|自分たちで|実際.*(エーアイ|ai)|どんなふうに|どのように.*使|活用事例/.test(q)&&!/(返信|予約|請求書|見積書|自動化|転記|メール)/.test(q))
 const personal=everyday&&key==='coaching'&&!extra&&!protect&&!contact&&!price
 const grammar=personal?[
  [/予定が|優先順位|何から手を/.test(q)?'今日やらないと誰かが困る仕事にだけ、まず印を付けてみませんか。':/後回し/.test(q)?'後回しにしている仕事を、最初の五分だけでできる作業に分けてみませんか。':/集中|気が散/.test(q)?'集中したい仕事を一つ選んで、その間だけ通知を切る方法があります。':/子育て|家族|育児/.test(q)?'まず家族と過ごしたい時間を決めて、その前に残る仕事を一緒に整理できます。':/アイデア|頭の中/.test(q)?'今、頭に浮かんでいることを順番を気にせず書き出してみませんか。':'今日の仕事を、ご自身の判断が必要なものと、誰かに任せられるものに分けてみませんか。']
 ]:!extra&&plan(state,key,q,{found,contact,price,hello,repeat,protected:protect})
 const example=extra||(repeat&&prev&&prev.root===key?prev:null)
 const route=example?.target||key
 const info={key:route,topic:example?(example.id==='reserve'||example.id==='dates'?'reserve':route):topic,done,contact,notes:example?[example.label]:state.notes.slice(),label:desks[route][0]}
 const lines=grammar||[...options[0].matchAll(/[^。！？]+[。！？]?/g)].map(m=>[m[0]])
 if(lines.length>1&&lines[0][0].length<6&&!grammar)lines.splice(0,2,[lines[0][0]+lines[1][0]])
 let answer=''
 for(const [i,line] of lines.entries()){
  const flat=line.map(x=>Array.isArray(x)?x[0]:x).join('')
  const exact=repeat||hello||price||protect||guide||contact||['support','belief','art','press'].includes(key)||(!extra&&key==='company')
  const text=generate&&!exact?generate({line,history,name,previous:answer,details:state.details,key:route,flat,last:state.last,i,exact,extra:!!extra,personal}):flat
  answer+=text
  emit?.({text,index:i,total:lines.length,info:i?undefined:info})
 }
 state.n++;state.last=answer;state.history=[...history,{role:'assistant',content:answer}].slice(-4);
 return {...info,answer};
}
