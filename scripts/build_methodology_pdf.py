#!/usr/bin/env python3
"""GCCI 방법론 PDF 생성 (HTML → Chrome headless → PDF)"""

import os, subprocess, tempfile

HTML = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>GCCI Methodology</title>
<style>
  @page { size: A4; margin: 22mm 20mm; }
  body {
    font-family: 'Apple SD Gothic Neo', 'AppleGothic', -apple-system, sans-serif;
    color: #1d1d1f;
    line-height: 1.65;
    font-size: 11pt;
    letter-spacing: -0.01em;
  }
  .cover {
    border-bottom: 3px solid #007aff;
    padding-bottom: 18px;
    margin-bottom: 28px;
  }
  .brand {
    font-size: 10pt;
    color: #007aff;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.18em;
    margin-bottom: 6px;
  }
  h1 {
    font-size: 32pt;
    font-weight: 900;
    margin: 0 0 4px 0;
    letter-spacing: -0.03em;
  }
  .subtitle {
    font-size: 13pt;
    color: #6e6e73;
    font-weight: 500;
    margin: 0;
  }
  h2 {
    font-size: 14pt;
    font-weight: 800;
    margin-top: 28px;
    margin-bottom: 10px;
    color: #1d1d1f;
    letter-spacing: -0.015em;
    border-left: 3px solid #007aff;
    padding-left: 10px;
  }
  h3 {
    font-size: 11pt;
    font-weight: 700;
    margin-top: 16px;
    margin-bottom: 6px;
    color: #1d1d1f;
  }
  p { margin: 8px 0; }
  ul { padding-left: 20px; margin: 8px 0; }
  li { margin: 4px 0; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 10pt; }
  th, td {
    border: 1px solid #e5e5ea;
    padding: 8px 10px;
    text-align: left;
  }
  th { background: #f5f5f7; font-weight: 700; color: #1d1d1f; }
  code, .formula {
    background: #f5f5f7;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'SF Mono', Menlo, monospace;
    font-size: 9.5pt;
    color: #007aff;
  }
  .formula-block {
    background: #f5f5f7;
    border-left: 3px solid #007aff;
    padding: 14px 18px;
    margin: 12px 0;
    font-family: 'SF Mono', Menlo, monospace;
    font-size: 10pt;
    color: #1d1d1f;
    white-space: pre-wrap;
  }
  .note {
    background: rgba(255,149,0,0.08);
    border-left: 3px solid #ff9500;
    padding: 12px 16px;
    margin: 14px 0;
    font-size: 10pt;
    color: #6e6e73;
  }
  .footer {
    margin-top: 40px;
    padding-top: 14px;
    border-top: 1px solid #e5e5ea;
    color: #aeaeb2;
    font-size: 9pt;
    text-align: center;
  }
  strong { color: #1d1d1f; font-weight: 700; }
</style>
</head>
<body>

<div class="cover">
  <p class="brand">NOTHING INDEX · Methodology Whitepaper</p>
  <h1>GCCI</h1>
  <p class="subtitle">Gurus Consensus Composite Index — 산출 방법론 v1.0</p>
</div>

<h2>1. 개요</h2>
<p>
  GCCI(Gurus Consensus Composite Index)는 미국 SEC EDGAR에 분기마다 공시되는 13F-HR 보고서를 기반으로,
  세계적으로 가장 영향력 있는 헤지펀드와 연기금·국부펀드·보험사가 <strong>공통적으로 보유하고 있는 종목</strong>을 추적하는
  컴포지트 지수입니다. 단일 매니저의 개별 베팅이 아닌 <strong>다수 기관의 합의(consensus)</strong>가 형성된 종목만을
  편입하는 것이 본 지수의 핵심 철학입니다.
</p>

<h2>2. 유니버스</h2>
<p>총 <strong>16개 기관</strong>의 최신 13F 공시를 사용합니다.</p>

<h3>2.1 헤지펀드 (9개)</h3>
<ul>
  <li>Citadel — Ken Griffin</li>
  <li>Millennium Management — Israel Englander</li>
  <li>Bridgewater Associates — Ray Dalio</li>
  <li>Point72 — Steve Cohen</li>
  <li>Duquesne Family Office — Stanley Druckenmiller</li>
  <li>Pershing Square — Bill Ackman</li>
  <li>Third Point — Daniel Loeb</li>
  <li>Tiger Global Management — Chase Coleman</li>
  <li>Viking Global Investors — Andreas Halvorsen</li>
</ul>

<h3>2.2 리얼머니 (7개)</h3>
<ul>
  <li>Berkshire Hathaway (보험·운용사) — Warren Buffett</li>
  <li>Prudential Financial (보험·운용사)</li>
  <li>CalSTRS (미국 연기금)</li>
  <li>OTPP (캐나다 온타리오 교직원 연금)</li>
  <li>KIC (한국투자공사 / 국부펀드)</li>
  <li>Temasek (싱가포르 / 국부펀드)</li>
  <li>PIF (사우디 / 국부펀드)</li>
</ul>

<div class="note">
  <strong>중복 처리:</strong> Berkshire Hathaway는 헤지펀드성 운용사이자 보험·운용사 카테고리에 모두 해당하나,
  지수 산출 시에는 <strong>1회만 카운트</strong>됩니다.
</div>

<h2>3. 종목 선정 기준</h2>

<h3>3.1 사전 필터</h3>
<ul>
  <li><strong>ETF·현금성 자산 제외</strong>: SPY, QQQ, GLD, IWM, EFA, EEM, IVV, IEFA, DFAC, PSMB 등</li>
  <li><strong>동일 종목 다른 클래스 통합</strong>: GOOG/GOOGL → GOOGL 1종목으로 합산</li>
  <li><strong>각 기관당 상위 10개 포지션</strong>만 사용 (롱테일 제외)</li>
</ul>

<h3>3.2 편입 기준</h3>
<div class="formula-block">조건: 보유 기관 수 ≥ 6곳  (유니버스 16개 중 약 38% 이상)</div>
<p>
  이는 단순 다수결을 넘어선 <strong>강한 컨센서스</strong>가 형성된 종목만 채택하기 위함입니다.
  4~5곳이 공통 보유하는 종목은 단순 우연일 가능성이 높으나, 6곳 이상에서 동시에 발견되는 경우
  <strong>구조적 합의(structural consensus)</strong>로 해석합니다.
</p>

<h2>4. 가중치 산출</h2>
<div class="formula-block">w(i) = count(i) / Σ count

count(i): 종목 i를 보유한 기관 수
Σ count: 모든 편입 종목의 보유 기관 수 합</div>

<p>
  보유 기관 수가 많을수록 더 강한 컨센서스로 간주하여 가중치가 비례 증가합니다.
  동점 발생 시에는 <strong>총 보유 가치(USD)</strong>가 큰 종목을 우선 순위에 둡니다.
</p>

<h2>5. 백테스트 방법론</h2>
<table>
  <tr><th>항목</th><th>설정값</th></tr>
  <tr><td>백테스트 기간</td><td>3개월 (rolling)</td></tr>
  <tr><td>벤치마크</td><td>SPDR S&amp;P 500 ETF (SPY)</td></tr>
  <tr><td>NAV 시작값</td><td>100.00</td></tr>
  <tr><td>가격 데이터</td><td>Yahoo Finance (auto-adjusted close)</td></tr>
  <tr><td>리밸런싱</td><td>분기 (13F 공시 시점)</td></tr>
  <tr><td>거래 비용</td><td>0bps (이상적 가정)</td></tr>
</table>

<h2>6. 알파 측정</h2>
<div class="formula-block">Alpha = R(GCCI) − R(SPY)

R(GCCI): GCCI 누적 수익률
R(SPY):  벤치마크 누적 수익률</div>

<h2>7. 한계와 주의사항</h2>
<ul>
  <li><strong>공시 지연</strong>: 13F는 분기 종료 후 45일까지 제출 의무. 따라서 본 지수는 최대 45일의 정보 지연이 존재합니다.</li>
  <li><strong>포지션 변화 미반영</strong>: 분기말 스냅샷일 뿐, 분기 중 매니저의 청산·진입은 반영되지 않습니다.</li>
  <li><strong>섹터 편중 가능성</strong>: 최근 분기 결과는 메가캡 테크에 편중되는 경향. QQQ 대비 알파 계산도 권장됩니다.</li>
  <li><strong>거래 비용 미반영</strong>: 실제 운용 시 슬리피지·수수료를 차감하면 알파가 축소됩니다.</li>
  <li><strong>생존자 편향</strong>: 현재 유니버스는 활발히 활동하는 17개 기관 중심. 청산된 펀드는 포함되지 않습니다.</li>
</ul>

<h2>8. 갱신 주기</h2>
<ul>
  <li><strong>구성종목</strong>: 분기 1회 (13F 공시 직후)</li>
  <li><strong>NAV</strong>: 거래일 종가 기준 일별 갱신</li>
  <li><strong>벤치마크</strong>: SPY 동일 주기로 동기화</li>
</ul>

<p class="footer">
  © NOTHING INDEX · 본 문서의 모든 데이터는 SEC EDGAR 공시 자료에 기반함<br>
  본 지수는 투자 참고용 정보이며, 투자 권유 또는 광고가 아닙니다.
</p>

</body>
</html>
"""

def main():
    here = os.path.dirname(__file__)
    root = os.path.join(here, '..')
    public_dir = os.path.join(root, 'public')
    os.makedirs(public_dir, exist_ok=True)

    # HTML 임시 파일
    with tempfile.NamedTemporaryFile(mode='w', suffix='.html', delete=False, encoding='utf-8') as f:
        f.write(HTML)
        html_path = f.name

    pdf_path = os.path.join(public_dir, 'gcci-methodology.pdf')

    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    cmd = [
        chrome,
        '--headless',
        '--disable-gpu',
        '--no-pdf-header-footer',
        f'--print-to-pdf={pdf_path}',
        f'file://{html_path}',
    ]
    print('Generating PDF...')
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    if result.returncode != 0:
        print('STDERR:', result.stderr[:500])

    os.unlink(html_path)

    if os.path.exists(pdf_path):
        size = os.path.getsize(pdf_path)
        print(f'✅ {pdf_path} ({size:,} bytes)')
    else:
        print('❌ PDF 생성 실패')

if __name__ == '__main__':
    main()
