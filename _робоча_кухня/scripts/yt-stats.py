# Статистика каналів через YouTube Data API (ключ підставляє проксі середовища, у коді ключа немає)
# Запуск: python3 _робоча_кухня/scripts/yt-stats.py
import json,urllib.request
B="https://youtube.googleapis.com/youtube/v3/"
def g(p): return json.load(urllib.request.urlopen(B+p))
for name,pl in [("Money","UUmXhYWB5H0Luz5iUN9ohq6w"),("SeasonZero","UU_seahsF_TW22ZtODAXyDXQ"),("Dad","UUkrf26AbLhZ6DWBh_K7_dpg")]:
    ids=[i['contentDetails']['videoId'] for i in g(f"playlistItems?part=contentDetails&maxResults=50&playlistId={pl}")['items']]
    v=g("videos?part=snippet,statistics,contentDetails&id="+",".join(ids))['items']
    print("==",name)
    for x in v:
        s=x['statistics'];print(x['snippet']['publishedAt'][:16],x['contentDetails']['duration'],s.get('viewCount'),'👍'+s.get('likeCount','0'),'💬'+s.get('commentCount','0'),x['snippet']['title'][:70])
