class User {
    constructor(public username: string, public password: string) {
        this.username = username;
        this.password = password;
    }
    static fromJSON(json: any) : User {
        return new User(json.username, json.password);
    }
}

export default User;
