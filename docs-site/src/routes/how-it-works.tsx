import { Guide, Section } from "../components/Guide";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/how-it-works")({
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <Guide title="分割の仕組み" description="「田中太郎」を例に、分割候補の選び方と信頼度の見方を説明します。">
      <Section id="space" title="1. 空白を探す" group="判定の流れ">
        <p>
          「田中 太郎」のように氏名の途中に半角や全角の空白があれば、最初の空白の前を姓、後ろを名として扱います。
          この場合は辞書を使わず、信頼度は 1.00 になります。
        </p>
      </Section>

      <Section id="score" title="2. 区切る位置ごとに候補を比べる">
        <p>
          空白がなければ、辞書の最大文字数に収まる範囲で、姓と名の組み合わせを採点します。
          「田中太郎」には3通りの候補があり、姓と名がどちらも辞書にある「田中」と「太郎」が最高点になります。
        </p>
        <table>
          <thead>
            <tr><th>分割位置</th><th>姓</th><th>名</th><th>スコア</th></tr>
          </thead>
          <tbody>
            <tr><td>2文字目の後</td><td>田中</td><td>太郎</td><td><strong>10.30</strong></td></tr>
            <tr><td>1文字目の後</td><td>田</td><td>中太郎</td><td>3.30</td></tr>
            <tr><td>3文字目の後</td><td>田中太</td><td>郎</td><td>0.47</td></tr>
          </tbody>
        </table>
        <p>
          姓と名をそれぞれ辞書と照合して、次の点数を付けます。
          <code>analyze</code> の候補では、姓の照合結果を <code>seiMatch</code>、名の照合結果を <code>meiMatch</code> で確認できます。
        </p>
        <table>
          <thead>
            <tr><th>照合結果</th><th>点数</th><th>条件</th></tr>
          </thead>
          <tbody>
            <tr><td>surface</td><td>4.0</td><td>表記が辞書と一致</td></tr>
            <tr><td>folded</td><td>2.5</td><td>異体字をまとめると一致</td></tr>
            <tr><td>reading</td><td>1.0</td><td>かなの入力が読みデータと一致</td></tr>
            <tr><td>none</td><td>0</td><td>一致なし</td></tr>
          </tbody>
        </table>
        <p>
          「田中」と「太郎」はそれぞれ 4.0 点です。姓の表記が一致すると 0.5 点、姓と名の両方が一致すると 0.8 点を加えます。
          さらに、姓と名がそれぞれ2文字なので 0.5 点ずつ加え、合計は 10.3 点です。
          5文字なら 0.2 点、6文字以上なら 0.4 点を引きます。辞書に一致しない1文字の姓は採用しません。
        </p>
        <p>
          漢字とかなが切り替わる位置が1か所なら、そこを区切りとする候補に加点します。
          文字種の境界がない場合は、辞書にない側の先頭と末尾の文字が姓と名のどちらでよく使われるかを調べて点数を調整します。
          このとき、姓か名の一方が1文字で辞書に一致し、もう一方が辞書にない場合は 1.5 点を引きます。
        </p>
      </Section>

      <Section id="confidence" title="3. 分割するかどうかを決める">
        <p>
          通常は最高点が 6.0 以上で、次点との差が 1.0 以上あるかを確認します。
          「田中太郎」は最高点が 10.3、次点との差が 7.0 で、姓も名も辞書に一致するため「田中」と「太郎」に分けます。
          信頼度は判定の根拠を示す目安です。正解の確率を表す値ではありません。
        </p>
        <table>
          <thead>
            <tr><th>信頼度</th><th>判定の根拠</th></tr>
          </thead>
          <tbody>
            <tr><td>1.00</td><td>空白、または辞書や文字種の境界に基づく強い根拠</td></tr>
            <tr><td>0.80</td><td>文字種の境界、またはカタカナ姓の規則</td></tr>
            <tr><td>0.75</td><td>姓が辞書に一致し、残りが名らしい表記</td></tr>
            <tr><td>0.70</td><td>片方が表記、もう片方が読みだけで一致</td></tr>
            <tr><td>0.01〜0.70</td><td>信頼度が低い候補からの推定</td></tr>
            <tr><td>0</td><td>未分割</td></tr>
          </tbody>
        </table>
        <p>
          漢字とかなの境界で分ける候補は、漢字側の表記が辞書に一致し、最高点が 6.0 以上なら、次点との差が 0.5 以上でも採用します。
          「ぺこら美奈子」のように、ひらがなの後に辞書と完全に一致する2文字以上の名が続く場合は、5.2 点以上で採用することもあります。
          「ジャガー横田」のようなカタカナ姓の候補では、後半の漢字を姓の辞書と照合します。
        </p>
        <p>
          姓だけが辞書に一致する場合でも、最高点が 4.5 以上で次点と 2.0 点以上の差があれば、残りの2〜3文字を名として扱えるか調べます。
          この判定は文字種の境界がなく、かなだけではない入力が対象です。
          名の先頭と末尾に多い文字の組み合わせか、敬称や役職名で終わっていないかも確認します。
        </p>
        <p>
          根拠が足りなければ分割を見送ります。<code>allowLowConfidence</code> を <code>true</code> にすると、
          採用可能な候補のうち最高点のものを返します。氏名ではないと判定した入力は分割しません。
        </p>
      </Section>

      <Section id="variants" title="異体字の扱い" group="辞書とサイズ">
        <p>
          旧字体や異体字は、辞書と照合するときに「齋」を「斎」、「髙」を「高」、「邊」を「辺」のようにまとめます。
          分割結果には入力時の表記を残します。ほかにも、齊→斉、濱→浜、﨑→崎、德→徳、廣→広、嶋→島、國→国、澤→沢、櫻→桜、龍→竜などに対応しています。
        </p>
      </Section>

      <Section id="dictionary" title="辞書データ">
        <p>
          同梱辞書には、<a href="https://clrd.ninjal.ac.jp/unidic/" target="_blank" rel="noopener">現代書き言葉 UniDic</a> から抽出した人名を収録しています。
        </p>
        <table>
          <thead><tr><th>種別</th><th>件数</th></tr></thead>
          <tbody>
            <tr><td>姓</td><td>18,364</td></tr>
            <tr><td>名</td><td>37,084</td></tr>
            <tr><td>異体字の対応表</td><td>669</td></tr>
            <tr><td>読みデータ（オプション）</td><td>26,289</td></tr>
          </tbody>
        </table>
      </Section>

      <Section id="sizes" title="バンドルサイズ">
        <p>各エントリポイントが読み込む共通ファイルを含みます。ファイルごとに gzip（圧縮レベル9）と Brotli（品質6・11）で圧縮し、それぞれのサイズを合計しました。1 KB は 1,000 バイトです。</p>
        <table>
          <thead>
            <tr><th>エントリポイント</th><th>圧縮前</th><th>gzip 9</th><th>Brotli 6</th><th>Brotli 11</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">seimei-split</th><td>283.4 KB</td><td>110.5 KB</td><td>107.5 KB</td><td>96.7 KB</td></tr>
            <tr><th scope="row">seimei-split/core</th><td>10.6 KB</td><td>4.8 KB</td><td>4.5 KB</td><td>3.9 KB</td></tr>
            <tr><th scope="row">seimei-split/reading</th><td>76.6 KB</td><td>34.3 KB</td><td>34.3 KB</td><td>31.7 KB</td></tr>
          </tbody>
        </table>
        <p><Link to="/docs">導入方法を読む →</Link></p>
      </Section>
    </Guide>
  );
}
