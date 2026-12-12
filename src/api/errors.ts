

export class badRequest extends Error {
  constructor(message: string) {
    super(message);
    this.name = "badRequest";
  }
}

export class unauthorized extends Error {
    constructor(message: string) {
        super(message);
        this.name = "unauthorized"
    }
}

export class forbidden extends Error {
    constructor(message: string) {
        super(message);
        this.name = "forbidden";
    }
}

export class notFound extends Error {
    constructor(message: string){
        super(message);
        this.name = "notFound";
    }
}