export interface LocalizedText {
  en: string;
  zh: string;
}

export interface ArticleSection {
  heading: LocalizedText;
  text: LocalizedText;
}

export interface Article {
  id: string;
  category: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  image: string;
  readingMinutes: number;
  related: number[];
  sections: ArticleSection[];
}

const pair = (en: string, zh: string): LocalizedText => ({ en, zh });
const section = (enHeading: string, zhHeading: string, en: string, zh: string): ArticleSection => ({
  heading: pair(enHeading, zhHeading),
  text: pair(en, zh),
});

export const articles: Article[] = [
  {
    id: "an-evening-bath",
    category: "Bath Rituals",
    title: pair("An evening bath, in three small gestures", "晚間沐浴的三個小動作"),
    excerpt: pair(
      "A towel within reach, one familiar object, and a place to put everything away.",
      "一條伸手就拿得到的毛巾、一件熟悉的用品，和用完後安放它們的位置。",
    ),
    image: "spa-architecture",
    readingMinutes: 1,
    related: [21, 23, 24, 30],
    sections: [
      section(
        "Begin with the room",
        "先整理空間",
        "Look at the bathroom from the place where you will sit. Is there somewhere dry to put a towel? Is the light comfortable enough to read a label? Clear one small surface and put your towel and change of clothes within easy reach. These choices take less time than searching for them later, and they give the evening a clear beginning.",
        "從準備坐下的位置看看浴室。哪裡適合放乾毛巾？燈光足以看清包裝上的字嗎？先清出一小塊檯面，把毛巾和換洗衣物放在順手的地方。這些小事只花一點時間，卻能讓沐浴有個從容的開始。",
      ),
      section(
        "Choose what fits tonight",
        "選擇適合今晚的方式",
        "A full bath and a foot bath ask different things of the room. On a busy evening, decide which you have space and time for before choosing a product. Read the directions on that specific pack, including its intended use. One product is enough. Leave the others on the shelf and notice the texture of the towel or the sound of the water.",
        "泡澡和足浴，需要的空間與時間不同。忙碌的晚上，先想想今晚適合哪一種，再挑用品。讀過手中這款產品的用途與使用說明，選一樣就好。把其他用品留在架上，感受毛巾的觸感，聽一聽水聲。",
      ),
      section(
        "Make room for next time",
        "為下次留一點餘裕",
        "Close the pack according to its care directions and return it to its place. Hang the towel where it can dry. If you want to repeat the ritual, remember one concrete detail that helped, perhaps the folded towel on a stool or the absence of a phone. That detail is easier to recreate than an idea of the perfect bath.",
        "依照包裝上的保存說明收好用品，再將毛巾掛起晾乾。若想保留這個習慣，記住一個讓你感覺舒服的細節。也許是摺在矮凳上的毛巾，也許是今晚把手機留在門外。下次，從這個小地方開始就好。",
      ),
    ],
  },
  {
    id: "reading-mineral-texture",
    category: "Mineral Education",
    title: pair("How to look at a mineral surface", "看懂礦石表面的層次"),
    excerpt: pair(
      "Follow one edge from shadow into daylight and the same object can look quite different.",
      "沿著同一條稜線，從陰影看到日光下，礦石就有了不同的表情。",
    ),
    image: "mineral-macro",
    readingMinutes: 1,
    related: [31, 41, 43, 51],
    sections: [
      section(
        "Start at the edge",
        "從稜線開始",
        "Place a mineral object against a plain background, then look at its outline before studying the surface. A rounded edge can catch a thin ribbon of light. A broken-looking contour can cast a much wider shadow. Trace the outline with your eyes and compare the lightest edge with the broadest face. You may notice a change in colour before you notice the change in shape.",
        "將礦石放在素色背景前，先看輪廓，再看表面。一道圓潤的稜線會映出細細的亮邊；起伏較大的輪廓，影子也更寬。沿著輪廓移動視線，比較最亮的邊緣和最寬的平面。你可能先察覺色澤變化，才留意到形狀的轉折。",
      ),
      section(
        "Change the light",
        "換個光線觀察",
        "Compare a front-lit view with one taken beside a window. Light arriving from the side makes ridges easier to see. In a photograph, surroundings matter too. A white surface can make a pale object almost disappear at its edge, while warm wood can lend the whole image an amber cast. Keep the background the same when comparing two pieces.",
        "試著比較正面打光和窗邊側光下的樣子。從一側照來的光，能讓細小的起伏更容易辨認。照片裡的背景也會影響觀感：淺色礦石放在白色桌面，邊緣有時近乎看不見；木質桌面則可能讓整張照片偏暖。比較兩件物件時，可以先選相同的背景。",
      ),
      section(
        "Read the caption",
        "讀懂影像說明",
        "An enlarged detail is useful for seeing texture, but it leaves out scale. Return to the overall view and check any stated dimensions. A family image gives an impression of a collection. To choose a particular piece, ask which images represent the actual object and which show a material study. Colour alone cannot establish a mineral's origin or intended use.",
        "局部放大有助觀察紋理，卻看不出實際大小。回到整體圖，再查看有無標示尺寸。系列示意圖呈現的是整組作品的印象。挑選單件物品時，可先確認哪些照片是實物，哪些是材質研究。單憑色澤，無法判定礦石的產地或適用用途。",
      ),
    ],
  },
  {
    id: "salt-plate-care",
    category: "Cooking & BBQ",
    title: pair("A place for the salt plate", "為鹽板留一個位置"),
    excerpt: pair(
      "Before planning a menu, find the plate's intended use and the instructions that belong to it.",
      "安排菜單之前，先確認這塊鹽板的用途，並找出它專屬的使用說明。",
    ),
    image: "culinary-scene",
    readingMinutes: 1,
    related: [11, 14, 15, 18],
    sections: [
      section(
        "Read the whole name",
        "先讀完整品名",
        "A rectangular slab can be a serving board or a cooking plate. Even from a clear photograph, the distinction may be impossible to see. Look for the exact product name, intended food-contact use and manufacturer's directions. A picture of a dish on a board tells you about presentation. Only product-specific instructions can tell you which equipment and methods the maker supports.",
        "同樣是長方形板材，可能是盛盤用具，也可能是料理鹽板。即使照片清晰，也不一定看得出差別。先確認完整品名、食品接觸用途與製造商說明。照片中端上一道料理，呈現的是擺盤效果；要確認可以搭配哪些設備，仍須查閱這款產品的說明。",
      ),
      section(
        "Keep the directions close",
        "保留專屬說明",
        "Before planning a dinner around a plate, gather the information you would want at the kitchen counter. Which face is intended for use? Does the stand belong to this model? What cleaning and storage steps does its maker specify? Keep the printed insert with the product name visible, or save an identified digital copy where someone else in your kitchen can find it.",
        "如果打算用鹽板招待客人，可以先整理幾個在廚房裡會遇到的問題。哪一面朝上？支架是否與這個型號配套？製造商對清潔和保存有哪些說明？將隨附說明書連同品名收好，或儲存一份註明型號的電子版，讓同住的人也找得到。",
      ),
      section(
        "Plan the return to the shelf",
        "先想好如何收回架上",
        "Leave a clear place for the board after service and follow its own care sequence before storing it. Keep the stand, instructions and identifying label together so that next time you can tell which pieces belong together. If the instructions are missing, ask for the exact model's care sheet before choosing a cleaning or heating method.",
        "上桌前，先想好用完後要把鹽板放在哪裡。依照這款產品的養護步驟整理，再收回架上。把支架、說明書與識別標籤放在一起，下次取用時一看就知道如何配對。如果找不到說明，先索取該型號的養護資料，再決定清潔或加熱方式。",
      ),
    ],
  },
  {
    id: "the-considered-gift",
    category: "Gift Guides",
    title: pair("A gift for the life they already live", "把禮物送進對方的日常"),
    excerpt: pair(
      "Start with a detail you have noticed about the person who will open the box.",
      "回想一個你曾經留意過的小細節，再來挑選禮物。",
    ),
    image: "gift",
    readingMinutes: 1,
    related: [9, 20, 30, 39, 49],
    sections: [
      section(
        "Remember a real moment",
        "想起一個真實的片刻",
        "Think back to the last time you shared a table, a trip or a quiet evening. Who ground pepper over the meal? Who chose the corner with a reading light? A detail you have actually observed is a better starting point than a broad label such as \"wellness lover.\" It tells you where the gift might sit and when it may come into use.",
        "想想上次一起吃飯、旅行，或度過安靜夜晚的情形。誰喜歡在餐桌上現磨胡椒？誰會挑有閱讀燈的角落坐下？比起「喜歡養生」這類籠統印象，一個親眼見過的細節，更能幫你想像禮物會被放在哪裡，以及何時會被拿起來使用。",
      ),
      section(
        "Choose a useful first piece",
        "先挑一件用得上的物品",
        "For someone who cooks most evenings, consider the format they already reach for. A grinder, refill and serving board occupy different places in a kitchen. For someone who enjoys a bath, first consider whether their home has a tub. If you are unsure about a personal routine, one well-chosen object for the table can make a more comfortable gift than a whole set.",
        "如果對方經常下廚，可以從他平常最常拿取的東西想起。研磨罐、補充包、盛食板，在廚房裡各有位置。如果對方喜歡泡澡，也先想想住處有沒有浴缸。對私人習慣不夠熟悉時，一件適合餐桌的物件，可能比整套禮盒更貼心。",
      ),
      section(
        "Put the thought into words",
        "把心意寫下來",
        "Write one sentence that connects the gift to a memory. \"For the first dinner in your new kitchen\" says more than a long description of the object. When comparing sets, check the listed contents and packaging details so you know what the recipient will actually open. A handwritten note can carry the personal part even when the wrapping is simple.",
        "寫一句話，把禮物和你們的回憶連起來。「送給你，在新廚房煮第一頓飯的那天。」短短一句，就比介紹物件本身更有心意。比較禮盒時，記得確認內容物與包裝說明，了解對方打開後會收到什麼。即使包裝簡單，一張手寫卡也能留下溫度。",
      ),
    ],
  },
  {
    id: "designing-with-salt-light",
    category: "Interior Design",
    title: pair("Drawing a wall with light", "以光描畫一面鹽牆"),
    excerpt: pair(
      "A first study for the designer, hotelier or architect considering an illuminated mineral surface.",
      "給正在構思透光礦石牆面的設計師、旅宿經營者與建築師。",
    ),
    image: "bricks",
    readingMinutes: 1,
    related: [51, 52, 54, 56, 58, 59],
    sections: [
      section(
        "Draw the view first",
        "先畫出觀看的位置",
        "Start with the person who will see the wall. A guest passing a reception desk reads a surface from a different distance than someone seated beside it. Sketch the wall and add the nearest doorway, chair or counter. Mark the usual line of sight. A photograph taken from that position can be a more useful first reference than a close-up of an appealing brick.",
        "先想想誰會看到這面牆。走過接待櫃檯的旅客，與坐在牆邊的人，觀看距離大不相同。試著畫出牆面，補上最近的門口、座椅或檯面，再標示平常的視線。從那個位置拍下的一張照片，往往比一塊漂亮鹽磚的特寫更適合作為討論的起點。",
      ),
      section(
        "Compare one variable at a time",
        "一次調整一個條件",
        "Set the width and height of the proposed face, then try two lighting impressions at the same size. Next keep the light fixed and change the orientation of the pattern. Save the views that interest you and write down what changed. A softer-looking surface on a screen is a question to explore with a physical sample under the project's intended lighting.",
        "先輸入預想牆面的寬與高，在相同尺寸下比較兩種光感。接著固定光線，改變排列方向。留下喜歡的畫面，並寫下是哪個條件造成差異。螢幕裡看起來柔和的效果，可以成為現場選樣的問題，再用實體樣品與計畫採用的照明來確認。",
      ),
      section(
        "Give the next conversation a starting point",
        "讓下一次討論有據可依",
        "A wall three metres wide and two metres high has a gross face area of six square metres. Mark doors and other openings separately. Add your location, application, preferred view and any dimensions that still need checking. This is enough for an initial design discussion. Quantities, installation details and a quotation require a site-specific review.",
        "寬三公尺、高兩公尺的牆面，正面總面積為六平方公尺。門洞或其他開口可另行註記。再補上地點、空間用途、偏好的畫面，以及仍待複量的尺寸，就有了初步討論的基礎。實際材料用量、安裝方式和報價，仍須依個別場地評估。",
      ),
    ],
  },
  {
    id: "care-by-purpose",
    category: "Product Care",
    title: pair("A care card for each object", "每一件物品，各有養護方式"),
    excerpt: pair(
      "Similar-looking mineral objects can belong in different places. Their labels tell you where to start.",
      "外觀相近的礦物物件，用途可能迥異。從產品標示開始認識它們。",
    ),
    image: "mineral-macro",
    readingMinutes: 1,
    related: [5, 14, 28, 31, 42, 43],
    sections: [
      section(
        "Identify the object you have",
        "先辨認手上的物件",
        "Lay the object beside its original label or packaging and match the product name. A salt bowl for display and a bowl intended for food can share a silhouette. The same is true of a polished decorative piece and a massage stone. Keep the intended use in your notes alongside the name, especially if several people share the same cupboard.",
        "把物件放在原來的標籤或包裝旁，核對完整品名。一只裝飾用鹽碗和可接觸食物的碗，外形可能很像；拋光擺件與按摩石也可能有相似輪廓。記錄品名時，順手寫下標示用途。若有幾個人共用同一座櫃子，這個小習慣特別方便。",
      ),
      section(
        "File the instructions where you use them",
        "把說明收在找得到的地方",
        "Keep care information close to the place where the object lives. A photo of the label can help when the print is small or the package takes up space. Include the model name in the filename. For a set, check whether different components have different instructions. A stand, a mineral piece and a textile pouch may each need their own entry.",
        "在物件平常使用的位置附近，留一份養護資料。若包裝太佔空間，或字體太小，可把標籤拍下來，以型號或完整品名命名。成套物品也要看看各部分是否另有說明。支架、礦石與布袋材質不同，可能需要分別記錄。",
      ),
      section(
        "Keep unanswered questions specific",
        "把不確定的地方問清楚",
        "If the care card has gone missing, identify the product before asking about cleaning, storage or heat. A clear photograph and a model or item number can help the supplier find the correct sheet. Until you have those details, keep the object in its labelled role. A familiar shape or a routine that worked for another item cannot establish suitability.",
        "若養護卡遺失，詢問清潔、收納或加熱方式前，先辨認品項。一張清楚的照片，加上型號或品號，能協助供應商找到對應資料。在資料確認前，依原標示用途保管。即使形狀接近，其他產品原本適用的方法，也不能直接套用。",
      ),
    ],
  },
];

// Numeric IDs refer to the original 60-object concept catalogue.
export const productTranslations: { id: number; ja: string; ko: string }[] = [
  { id: 1, ja: "ヒマラヤピンクソルト 細粒 500g", ko: "히말라야 핑크솔트 고운 입자 500g" },
  { id: 2, ja: "ヒマラヤピンクソルト 細粒 1kg", ko: "히말라야 핑크솔트 고운 입자 1kg" },
  { id: 3, ja: "ヒマラヤピンクソルト 粗粒 500g", ko: "히말라야 핑크솔트 굵은 입자 500g" },
  { id: 4, ja: "ヒマラヤピンクソルト 粗粒 1kg", ko: "히말라야 핑크솔트 굵은 입자 1kg" },
  { id: 5, ja: "ヒマラヤピンクソルト ミル入り 200g", ko: "히말라야 핑크솔트 그라인더 200g" },
  { id: 6, ja: "ヒマラヤピンクソルト 詰め替え用 500g", ko: "히말라야 핑크솔트 리필 500g" },
  { id: 7, ja: "ヒマラヤピンクソルト 料理用", ko: "히말라야 핑크솔트 요리용 소금" },
  { id: 8, ja: "ヒマラヤピンクソルト シーズニングブレンド", ko: "히말라야 핑크솔트 시즈닝 블렌드" },
  { id: 9, ja: "ヒマラヤピンクソルト プレミアムギフトジャー", ko: "히말라야 핑크솔트 프리미엄 선물용 병" },
  { id: 10, ja: "ヒマラヤピンクソルト レストラン用パック", ko: "히말라야 핑크솔트 레스토랑용 팩" },
  { id: 11, ja: "ヒマラヤ岩塩 調理プレート", ko: "히말라야 암염 요리용 플레이트" },
  { id: 12, ja: "ヒマラヤ岩塩 ステーキプレート", ko: "히말라야 암염 스테이크 플레이트" },
  { id: 13, ja: "ヒマラヤ岩塩 バーベキュープレート", ko: "히말라야 암염 바비큐 플레이트" },
  { id: 14, ja: "ヒマラヤ岩塩 サービングボード", ko: "히말라야 암염 서빙 보드" },
  { id: 15, ja: "ヒマラヤ岩塩 調理ブロック", ko: "히말라야 암염 요리용 블록" },
  { id: 16, ja: "ヒマラヤ岩塩 グリルプレート", ko: "히말라야 암염 그릴 플레이트" },
  { id: 17, ja: "MONTARA バーベキュースターターセット", ko: "MONTARA 바비큐 스타터 세트" },
  { id: 18, ja: "MONTARA 岩塩プレート＆スタンドセット", ko: "MONTARA 암염 플레이트와 받침대 세트" },
  { id: 19, ja: "MONTARA プレミアムバーベキューシステム", ko: "MONTARA 프리미엄 바비큐 시스템" },
  { id: 20, ja: "MONTARA アウトドアクッキング ギフトセット", ko: "MONTARA 야외 요리 기프트 세트" },
  { id: 21, ja: "ヒマラヤ バスソルト 500g", ko: "히말라야 배스 솔트 500g" },
  { id: 22, ja: "ヒマラヤ バスソルト 1kg", ko: "히말라야 배스 솔트 1kg" },
  { id: 23, ja: "プレミアム ミネラル入浴料", ko: "프리미엄 미네랄 입욕제" },
  { id: 24, ja: "ヒマラヤ フットバスソルト", ko: "히말라야 족욕제" },
  { id: 25, ja: "ミネラル フットバスセット", ko: "미네랄 족욕 세트" },
  { id: 26, ja: "ヒマラヤ ボディスクラブソルト", ko: "히말라야 바디 스크럽 솔트" },
  { id: 27, ja: "ミネラル ボディポリッシュ", ko: "미네랄 바디 폴리시" },
  { id: 28, ja: "ヒマラヤ岩塩 石けん", ko: "히말라야 소금 비누" },
  { id: 29, ja: "クリスタルソルト ハンドソープバー", ko: "크리스털 솔트 핸드 클렌징 바" },
  { id: 30, ja: "プレミアム バスリチュアル ギフトセット", ko: "프리미엄 배스 리추얼 기프트 세트" },
  { id: 31, ja: "ヒマラヤ マッサージストーン", ko: "히말라야 마사지 스톤" },
  { id: 32, ja: "ヒマラヤ エッグ型マッサージストーン", ko: "히말라야 달걀형 마사지 스톤" },
  { id: 33, ja: "ヒマラヤ マッサージストーン ペア", ko: "히말라야 마사지 스톤 한 쌍" },
  { id: 34, ja: "全身用マッサージストーンセット", ko: "전신 마사지 스톤 세트" },
  { id: 35, ja: "プロフェッショナル スパマッサージセット", ko: "전문가용 스파 마사지 세트" },
  { id: 36, ja: "ホットストーン マッサージセット", ko: "온열 마사지 스톤 세트" },
  { id: 37, ja: "MONTARA マッサージリチュアルキット", ko: "MONTARA 마사지 리추얼 키트" },
  { id: 38, ja: "MONTARA ホームマッサージセット", ko: "MONTARA 홈 마사지 세트" },
  { id: 39, ja: "プレミアム マッサージギフトボックス", ko: "프리미엄 마사지 기프트 박스" },
  { id: 40, ja: "プロ用マッサージソルト 詰め替えコレクション", ko: "전문가용 마사지 솔트 리필 컬렉션" },
  { id: 41, ja: "ヒマラヤ岩塩 キャンドルホルダー", ko: "히말라야 암염 캔들 홀더" },
  { id: 42, ja: "ヒマラヤ岩塩 ボウル", ko: "히말라야 암염 볼" },
  { id: 43, ja: "ヒマラヤ岩塩 装飾用クリスタル", ko: "히말라야 암염 장식용 결정" },
  { id: 44, ja: "ヒマラヤ岩塩 ウェルネスストーン", ko: "히말라야 암염 웰니스 스톤" },
  { id: 45, ja: "ミネラル 瞑想セット", ko: "미네랄 명상 세트" },
  { id: 46, ja: "ホームスパ リチュアルボックス", ko: "홈 스파 리추얼 박스" },
  { id: 47, ja: "MONTARA リラクゼーションコレクション", ko: "MONTARA 릴랙세이션 컬렉션" },
  { id: 48, ja: "MONTARA 瞑想コレクション", ko: "MONTARA 명상 컬렉션" },
  { id: 49, ja: "プレミアム ホームウェルネス ギフトセット", ko: "프리미엄 홈 웰니스 기프트 세트" },
  { id: 50, ja: "MONTARA ラグジュアリー ウェルネスボックス", ko: "MONTARA 럭셔리 웰니스 박스" },
  { id: 51, ja: "ヒマラヤ岩塩 ブリック", ko: "히말라야 암염 벽돌" },
  { id: 52, ja: "ヒマラヤ岩塩 ウォールパネル", ko: "히말라야 암염 벽면 패널" },
  { id: 53, ja: "ソルトルーム 施工コレクション", ko: "소금방 시공 컬렉션" },
  { id: 54, ja: "スパ用岩塩ウォールシステム", ko: "스파용 암염 벽체 시스템" },
  { id: 55, ja: "サウナ用岩塩ウォールコレクション", ko: "사우나용 암염 벽체 컬렉션" },
  { id: 56, ja: "ホテルのウェルネス空間向け岩塩ウォール", ko: "호텔 웰니스 공간용 암염 벽체" },
  { id: 57, ja: "飲食店・商業空間向け岩塩インスタレーション", ko: "레스토랑·상업 공간용 암염 설치물" },
  { id: 58, ja: "オーダーメイド岩塩ウォール設計サービス", ko: "맞춤형 암염 벽면 디자인 서비스" },
  { id: 59, ja: "ソルトルーム設計相談", ko: "소금방 설계 상담" },
  { id: 60, ja: "MONTARA プロフェッショナル ウェルネスプロジェクト", ko: "MONTARA 프로페셔널 웰니스 프로젝트" },
];
