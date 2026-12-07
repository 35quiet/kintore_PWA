'use strict';
/* 筋トレ管理 PWA - 固定データ(種目・色・定数) */
const VER = '3.2.8';

const PARTS = [['chest','胸'],['back','背中'],['sho','肩'],['arm','腕'],['leg','脚'],['abs','腹'],['full','全身']];
const PN = Object.fromEntries(PARTS);
const MAIN_PARTS = ['chest','back','sho','arm','leg','abs'];
const DEF_COLORS = {chest:'#FF5A36',back:'#4C8DFF',sho:'#FFC53D',arm:'#B16CFF',leg:'#2EE59D',abs:'#FF7EB6',full:'#FF9A3C'};
const PALETTE = ['#FF5A36','#FF9A3C','#FFC53D','#A3E635','#2EE59D','#22D3EE','#4C8DFF','#8B5CF6','#B16CFF','#FF7EB6','#F43F5E','#94A3B8'];
/* 回復の目安(時間)。医学的な基準ではなく一般的な目安 */
const REC_H = {chest:72,back:72,leg:72,sho:48,arm:48,abs:48,full:72};

const EQ = [['bar','バーベル'],['db','ダンベル'],['cable','ケーブル'],['mach','マシン'],['bw','自重'],['oth','その他']];
const EQN = Object.fromEntries(EQ);
const REST_EQ = {bar:150,db:90,cable:75,mach:90,bw:60,oth:60};
const TYPES = [['wr','重量 × 回数'],['reps','回数のみ'],['time','時間']];

/* [器具, 名前, 記録タイプ, 休憩秒, 固定ID] */
const RAW = {
  chest:[
    ['bar','ベンチプレス','wr',150,'bench'],['bar','インクラインベンチプレス'],['bar','デクラインベンチプレス'],
    ['db','ダンベルベンチプレス'],['db','インクラインダンベルプレス'],['db','ダンベルフライ'],['db','インクラインダンベルフライ'],['db','ダンベルプルオーバー'],
    ['cable','ケーブルクロスオーバー'],['cable','ローケーブルフライ'],
    ['mach','ペックデックフライ'],['mach','チェストプレス'],['mach','スミスマシンベンチプレス'],
    ['bw','腕立て伏せ','reps',60],['bw','ワイド腕立て伏せ','reps',60],['bw','ディップス(胸)','reps',90]
  ],
  back:[
    ['bar','デッドリフト','wr',180,'deadlift'],['bar','ベントオーバーロウ'],['bar','Tバーロウ'],['bar','ペンドレイロウ'],['bar','バーベルシュラッグ'],['bar','グッドモーニング'],
    ['db','ワンハンドダンベルロウ'],['db','ダンベルシュラッグ'],
    ['cable','ラットプルダウン'],['cable','ワイドグリップラットプルダウン'],['cable','シーテッドケーブルロウ'],['cable','ストレートアームプルダウン'],
    ['mach','マシンロウ'],['mach','ハイパーエクステンション'],['mach','アシステッド懸垂マシン'],
    ['bw','懸垂(チンニング)','reps',120],['bw','逆手懸垂(チンアップ)','reps',120],['bw','インバーテッドロウ','reps',90]
  ],
  sho:[
    ['bar','ショルダープレス(バーベル)','wr',150,'ohp'],['bar','アップライトロウ'],
    ['db','ダンベルショルダープレス'],['db','アーノルドプレス'],['db','サイドレイズ'],['db','フロントレイズ'],['db','リアレイズ'],
    ['cable','ケーブルサイドレイズ'],['cable','フェイスプル'],
    ['mach','マシンショルダープレス'],['mach','リバースペックフライ'],['mach','スミスショルダープレス'],
    ['bw','パイクプッシュアップ','reps',60]
  ],
  arm:[
    ['bar','バーベルカール'],['bar','EZバーカール'],['bar','クローズグリップベンチプレス'],['bar','ライイングトライセプスエクステンション'],
    ['db','ダンベルカール'],['db','ハンマーカール'],['db','インクラインダンベルカール'],['db','コンセントレーションカール'],['db','フレンチプレス'],['db','トライセプスキックバック'],['db','リストカール'],
    ['cable','ケーブルカール'],['cable','ケーブルプッシュダウン'],['cable','ロープトライセプスプッシュダウン'],['cable','オーバーヘッドケーブルエクステンション'],
    ['mach','プリーチャーカール'],['mach','マシンアームカール'],['mach','マシントライセプスエクステンション'],
    ['bw','ベンチディップス','reps',60],['bw','ダイヤモンド腕立て伏せ','reps',60]
  ],
  leg:[
    ['bar','バーベルスクワット','wr',180,'squat'],['bar','フロントスクワット'],['bar','ルーマニアンデッドリフト'],['bar','スティッフレッグデッドリフト'],['bar','ヒップスラスト'],['bar','バーベルランジ'],
    ['db','ゴブレットスクワット'],['db','ブルガリアンスクワット'],['db','ダンベルランジ'],['db','ウォーキングランジ'],['db','ダンベルルーマニアンデッド'],['db','ステップアップ'],
    ['mach','レッグプレス','wr',120],['mach','ハックスクワット'],['mach','レッグエクステンション'],['mach','ライイングレッグカール'],['mach','シーテッドレッグカール'],
    ['mach','ヒップアブダクション'],['mach','ヒップアダクション'],['mach','スミススクワット'],['mach','スタンディングカーフレイズ'],['mach','シーテッドカーフレイズ'],
    ['cable','ケーブルプルスルー'],
    ['bw','ジャンプスクワット','reps',60],['bw','グルートブリッジ','reps',60],['bw','自重スクワット','reps',60]
  ],
  abs:[
    ['bw','クランチ','reps',45],['bw','シットアップ','reps',45],['bw','レッグレイズ','reps',45],['bw','ハンギングレッグレイズ','reps',60],['bw','バイシクルクランチ','reps',45],
    ['bw','プランク','time',45],['bw','サイドプランク','time',45],['bw','マウンテンクライマー','time',45],['bw','ロシアンツイスト','reps',45],
    ['oth','アブローラー','reps',60],['cable','ケーブルクランチ','wr',60],['cable','ウッドチョッパー','wr',60],['bw','ドラゴンフラッグ','reps',90]
  ],
  full:[
    ['oth','バーピー','reps',60],['oth','ケトルベルスイング','wr',75],['oth','スラスター','wr',90],['bar','パワークリーン','wr',150],['bar','スナッチ','wr',150],
    ['oth','バトルロープ','time',60],['oth','ランニング','time',60],['mach','エアロバイク','time',60],['mach','ローイングマシン','time',60],['oth','縄跳び','time',60]
  ]
};
const BUILTIN = [];
(function(){
  let i = 0;
  for (const part of Object.keys(RAW)) {
    for (const r of RAW[part]) {
      i++;
      const [eq, name, type, rest, id] = r;
      BUILTIN.push({id: id || ('x' + String(i).padStart(3,'0')), name, parts:[part], equip:eq, type:type || 'wr', rest: rest || REST_EQ[eq], custom:false});
    }
  }
  /* 追加種目: IDがずれて記録が壊れないよう、必ず末尾に固定IDで足す */
  BUILTIN.push({id: 'add_bicepscurl', name: 'バイセップスカール', parts: ['arm'], equip: 'db', type: 'wr', rest: REST_EQ.db, custom: false});
  BUILTIN.push({id: 'add_reversecurl', name: 'リバースカール', parts: ['arm'], equip: 'bar', type: 'wr', rest: REST_EQ.bar, custom: false});
  BUILTIN.push({id: 'add_dbarmcurl', name: 'ダンベルアームカール', parts: ['arm'], equip: 'db', type: 'wr', rest: REST_EQ.db, custom: false});
  BUILTIN.push({id: 'add_abcrunch', name: 'アブドミナルクランチ', parts: ['abs'], equip: 'mach', type: 'wr', rest: REST_EQ.mach, custom: false});
})();

/* たんぱく質の目安量(g)。あくまで目安 */
const FOOD_BUILTIN = [
  ['プロテイン1杯',20,'P','#FF5A36'],['ゆで卵1個',6,'卵','#FFB020'],['鶏むね肉100g',23,'鶏','#34D399'],
  ['納豆1パック',8,'納','#B16CFF'],['牛乳200ml',7,'乳','#4C8DFF'],['ヨーグルト100g',10,'ヨ','#FF7EB6'],
  ['豆腐1/2丁',10,'豆','#22D3EE'],['サバ缶1缶',20,'魚','#94A3B8']
];

/* テーマカラー [名前, 主色, 副色] */
const THEMES = {orange:['オレンジ','#d95b00','#ff8a1f'],red:['レッド','#d63c36','#ea5a52'],blue:['ブルー','#2f6df6','#4c8dff'],green:['グリーン','#16a870','#2ec48a'],purple:['パープル','#7c4dff','#a46bff'],pink:['ピンク','#e5497f','#ff7eb6']};
/* ホーム画面のブロック */
const HOME_IDS = ['sw','auto','btn','today','week','vol','backup','sug','rec','goal','quick','info'];
const HOME_NAMES = {sw:'時間計測(スタート/ストップ)',auto:'自動計測(種目を追加した時から)',btn:'トレーニング追加ボタン',today:'今日のトレーニング(追加した種目)',week:'今週の目標(トレ日数)',vol:'週間ボリュームの推移と目標達成率',backup:'バックアップ',sug:'休養日・メニューの提案',rec:'部位ごとの回復状況',goal:'1RMの目標',quick:'たんぱく質・レポート',info:'お知らせ'};

/* ホーム上部の枠に出せる内容 */
const HERO_IDS = ['streak','goal','reco','week','protein','vol'];
const HERO_NAMES = {streak:'連続日数',goal:'目標までの日数',reco:'今日のオススメ部位',week:'今週のトレ日数',protein:'今日のたんぱく質',vol:'7日間の負荷量'};
