# 20_awards_call.html을 만듭니다 (트로피·해 그림을 끼워 넣음).
import os
G = os.path.dirname(os.path.abspath(__file__)) + os.sep
trophy = open(G + 'trophy.svg', encoding='utf-8').read().replace('<title id="trophyT">TROPHY_TITLE</title>', '<title id="trophyT">떠오르는 해와 물그림자가 이루는 트로피 · The trophy formed by the rising sun and its reflection</title>')
suns = [open(G + 'sun%d.svg' % i, encoding='utf-8').read().replace('<svg ', '<svg class="tl__sun" ').replace('\n', '') for i in (1, 2, 3, 4)]
AW = [
 ('대상', 'Grand Prix', '편', 'film', '올해 출품작 가운데 가장 뛰어난 작품', 'The best film among this year’s entries', True),
 ('심사위원 특별상', 'Special Jury Prize', '편', 'film', '심사위원단이 특별히 주목한 작품', 'A film the jury wishes to single out', False),
 ('감독상', 'Best Director', '명', 'director', '연출이 가장 뛰어난 감독', 'Outstanding direction', False),
 ('각본상', 'Best Screenplay', '편', 'film', '이야기와 구성이 가장 뛰어난 작품', 'Outstanding writing and story', False),
 ('연기상', 'Best Performance', '명', 'actor', '가장 인상적인 연기를 보여 준 배우', 'The most memorable performance by an actor', False),
 ('AI 시각효과상', 'Best AI Visual Effects', '편', 'film', '생성형 AI를 시각효과로 가장 뛰어나게 쓴 작품', 'The most accomplished use of generative AI as visual effects', False),
 ('AI 혁신상', 'AI Innovation Award', '편', 'film', '생성형 AI로 새로운 표현을 연 작품', 'A film that opens new expressive ground with generative AI', False),
 ('제주상', 'Jeju Award', '편', 'film', '제주의 장소와 문화, 이야기를 가장 인상 깊게 담은 작품', 'The most memorable use of Jeju’s places, culture or stories', False),
 ('학생 작품상', 'Best Student Film', '편', 'film', '학생 감독의 작품 가운데 가장 뛰어난 작품', 'The best film directed by a student', False),
]
rows = []
for ko, en, uk, ue, dk, de, grand in AW:
    rows.append('        <li class="prize' + (' prize--grand' if grand else '') + '">\n'
      '          <svg class="prize__ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#laurel"/></svg>\n'
      '          <div class="prize__name"><span class="ko">' + ko + '</span><span class="en">' + en + '</span><span class="prize__alt"><span class="ko" lang="en">' + en + '</span><span class="en" data-keep data-x="' + en + '" lang="ko">' + ko + '</span></span></div>\n'
      '          <div class="prize__n">1<small><span class="ko">' + uk + '</span><span class="en">' + ue + '</span></small></div>\n'
      '          <p class="prize__for"><span class="ko">' + dk + '</span><span class="en">' + de + '</span></p>\n'
      '        </li>')
TL = [
 ('', '2026. 12. 10.', '10 DEC 2026', '목요일', 'Thursday', '접수 시작', 'Entries open', '이 홈페이지에서 신청서를 만들어 접수처로 보냅니다.', 'Create your entry sheet on this site and send it to the entry desk.', True),
 (' is-key', '2027. 1. 15.', '15 JAN 2027', '금요일 23:59 KST', 'Friday, 23:59 KST (UTC+9)', '접수 마감', 'Entry deadline', '출품 신청서와 심사용 스크리너 링크를 이때까지 보냅니다.', 'Send your entry sheet and preview screener link by this time.', True),
 ('', '2027. 1. 18.', '18 JAN 2027', '월요일, 상영 19:00 KST', 'Monday, screening 19:00 KST', '수상 후보작 발표와 상영', 'Nominees announced and screened', '출품자에게 이메일로 알리고 이 홈페이지에 공개합니다. 저녁 7시에 후보작 여러 편을 롯데시네마 제주연동에서 상영합니다.', 'By email to entrants, and on this site. Selected nominated films are screened at 19:00 at Lotte Cinema Jeju Yeon-dong.', True),
 (' is-key', '2027. 1. 19.', '19 JAN 2027', '화요일 10:00–13:00 KST', 'Tuesday, 10:00–13:00 KST', '시상식', 'Awards ceremony', '9개 부문 시상, 대상작 상영, 심사 총평. 롯데시네마 제주연동 5관, 제주시.', 'Nine awards, screening of the Grand Prix film, jury remarks. Screen 5, Lotte Cinema Jeju Yeon-dong, Jeju City.', False),
]
tl = []
# 접수 시작 안내는 접수 방식에 따라 다르게 적는다: 홈페이지 접수(only-online) / 이메일 접수(only-mail)
ONLINE_P = {0: ('신청서를 채우고 제출하면 바로 접수됩니다.', 'Fill in the form and submit it. Your entry is received straight away.')}
for i, (cls, dk, de, wk, we, ek, ee, pk, pe, _) in enumerate(TL):
    if i in ONLINE_P:
        ok, oe = ONLINE_P[i]
        body = ('        <p class="tl__p only-online"><span class="ko">' + ok + '</span><span class="en">' + oe + '</span></p>\n'
                '        <p class="tl__p only-mail"><span class="ko">' + pk + '</span><span class="en">' + pe + '</span></p>\n')
    else:
        body = '        <p class="tl__p"><span class="ko">' + pk + '</span><span class="en">' + pe + '</span></p>\n'
    tl.append('      <li class="tl__i' + cls + '">\n        ' + suns[i] + '\n'
      '        <p class="tl__d"><span class="ko">' + dk + '</span><span class="en" data-keep>' + de + '</span></p>\n'
      '        <p class="tl__w"><span class="ko">' + wk + '</span><span class="en">' + we + '</span></p>\n'
      '        <h3 class="tl__e"><span class="ko">' + ek + '</span><span class="en">' + ee + '</span></h3>\n'
      + body +
      '      </li>')
t = open(G + 'tpl20.html', encoding='utf-8').read()
for k, v in (('@@TROPHY@@', trophy), ('@@ROWS@@', '\n'.join(rows)), ('@@TL@@', '\n'.join(tl))):
    assert t.count(k) == 1, k; t = t.replace(k, v)
open(os.path.join(os.path.dirname(G.rstrip(os.sep)), 'src', '20_awards_call.html'), 'w', encoding='utf-8').write(t)
print('20 written', len(t))
