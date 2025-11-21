export namespace main {
	
	export class Profile {
	    username: string;
	    name: string;
	    avatar: string;
	    platforms: Record<string, string>;
	
	    static createFrom(source: any = {}) {
	        return new Profile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.username = source["username"];
	        this.name = source["name"];
	        this.avatar = source["avatar"];
	        this.platforms = source["platforms"];
	    }
	}

}

