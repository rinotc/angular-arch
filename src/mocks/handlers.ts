import {http, HttpResponse} from "msw";

export const handlers = [
  // GET /api/users/:id
  http.get("/api/users/:id", ({params}) => {
    const {id} = params;

    const users = [
      {id: "1", firstName: "太郎", lastName: "田中"},
      {id: "2", firstName: "花子", lastName: "佐藤"},
      {id: "3", firstName: "次郎", lastName: "鈴木"}
    ]
    // idをキーとしたMapを作成
    const userMap = users.reduce((map, user) => {
      map.set(user.id, user);
      return map;
    }, new Map<string, typeof users[0]>());


    const user = userMap.get(id as string);
    if (!user) {
      return HttpResponse.json(
        {error: "User not found"},
        {status: 404}
      );
    }

    return HttpResponse.json(user);
  }),

  // GET /api/users（全ユーザー取得）
  http.get("/api/users", ({request}) => {
    const url = new URL(request.url);

    let users = [
      {id: "1", firstName: "太郎", lastName: "田中"},
      {id: "2", firstName: "花子", lastName: "佐藤"},
      {id: "3", firstName: "次郎", lastName: "鈴木"}
    ];

    // クエリパラメータでフィルタリング
    const firstNameFilter = url.searchParams.get("firstName");
    if (firstNameFilter) {
      users = users.filter(user =>
        user.firstName.includes(firstNameFilter)
      );
    }

    return HttpResponse.json(users);
  }),

  // POST /api/users（ユーザー作成）
  http.post("/api/users", async ({request}) => {
    const newUser = await request.json() as any;

    // バリデーション
    if (!newUser.firstName || !newUser.lastName) {
      return HttpResponse.json(
        {error: "firstName and lastName are required"},
        {status: 400}
      );
    }

    const userWithId = {
      ...newUser,
      id: Date.now().toString()
    };

    return HttpResponse.json(userWithId, {status: 201});
  }),

  // PUT /api/users/:id（ユーザー更新）
  http.put("/api/users/:id", async ({params, request}) => {
    const {id} = params;
    const updatedData = await request.json() as any;

    const updatedUser = {
      ...updatedData,
      id: id as string
    };

    return HttpResponse.json(updatedUser);
  }),

  // DELETE /api/users/:id（ユーザー削除）
  http.delete("/api/users/:id", ({params}) => {
    const {id} = params;

    // 存在チェック（実際の実装では必要に応じて）
    return new HttpResponse(null, {status: 204});
  }),
];
